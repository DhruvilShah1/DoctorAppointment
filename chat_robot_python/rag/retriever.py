
import os
import time
from typing import Optional

from langchain_core.documents import Document

from rag.Ranking import get_candidate_count, rerank_documents
from rag.vector_store import (
    load_vector_store,
    search_with_scores
)

RERANK_ENABLED = os.getenv(
    "RERANK_ENABLED",
    "true"
).strip().lower() in {"1", "true", "yes", "on"}


class MedicalRetriever:
    """
    Retrieve relevant medical information from FAISS
    and measure retrieval performance.
    """

    def __init__(
        self,
        vector_store=None,
        top_k: int = 7,
        score_threshold: Optional[float] = None,
        use_reranking: Optional[bool] = None
    ):
        self.vector_store = vector_store
        self.top_k = top_k
        self.score_threshold = score_threshold
        self.use_reranking = (
            RERANK_ENABLED
            if use_reranking is None
            else bool(use_reranking)
        )

        if self.top_k <= 0:
            raise ValueError("top_k must be greater than zero.")

        if (
            self.score_threshold is not None
            and self.score_threshold < 0
        ):
            raise ValueError("score_threshold cannot be negative.")

    def _get_vector_store(self):
        """Load FAISS only when it has not already been supplied."""

        if self.vector_store is None:
            self.vector_store = load_vector_store()

        return self.vector_store

    def retrieve_with_metrics(
        self,
        question: str,
        top_k: Optional[int] = None,
        score_threshold: Optional[float] = None,
        use_reranking: Optional[bool] = None
    ) -> dict:
        """
        Retrieve documents and return detailed timing metrics.

        When reranking is enabled, this fetches a larger FAISS candidate set,
        reranks it with a cross-encoder, and returns the top-k results.
        search_time_ms includes query embedding plus the vector-store
        similarity search until vector_store.py is instrumented to separate
        those operations.
        """

        total_start = time.perf_counter()

        if not question or not question.strip():
            raise ValueError("Question cannot be empty.")

        question = question.strip()

        k = top_k if top_k is not None else self.top_k

        threshold = (
            score_threshold
            if score_threshold is not None
            else self.score_threshold
        )

        rerank_enabled = (
            self.use_reranking
            if use_reranking is None
            else bool(use_reranking)
        )

        if k <= 0:
            raise ValueError("top_k must be greater than zero.")

        # 1. Load or retrieve the existing FAISS store.
        store_start = time.perf_counter()

        vector_store = self._get_vector_store()

        store_load_time = (
            time.perf_counter() - store_start
        ) * 1000

        # 2. Query embedding + FAISS similarity search.
        search_start = time.perf_counter()

        candidate_k = (
            get_candidate_count(k)
            if rerank_enabled
            else k
        )

        results = search_with_scores(
            query=question,
            vector_store=vector_store,
            k=candidate_k
        )

        search_time = (
            time.perf_counter() - search_start
        ) * 1000

        # 3. Convert search results to application dictionaries.
        conversion_start = time.perf_counter()

        retrieved_documents = []

        for document, score in results:

            if threshold is not None and score > threshold:
                continue

            metadata = document.metadata or {}

            retrieved_documents.append({
                "content": document.page_content,
                "source": metadata.get("source", "Unknown"),
                "page": metadata.get("page"),
                "file_path": metadata.get("file_path"),
                "start_index": metadata.get("start_index"),
                "score": float(score),
                "vector_score": float(score)
            })

        conversion_time = (
            time.perf_counter() - conversion_start
        ) * 1000

        # 4. Rerank retrieved candidates.
        rerank_start = time.perf_counter()

        retrieved_documents, ranking_metrics = rerank_documents(
            question=question,
            documents=retrieved_documents,
            top_k=k,
            enabled=rerank_enabled
        )

        rerank_time = (
            time.perf_counter() - rerank_start
        ) * 1000

        total_time = (
            time.perf_counter() - total_start
        ) * 1000

        return {
            "documents": retrieved_documents,
            "metrics": {
                "vector_store_load_time_ms": round(
                    store_load_time, 2
                ),
                "search_time_ms": round(
                    search_time, 2
                ),
                "candidate_count": len(results),
                "candidate_after_threshold": len(retrieved_documents)
                if ranking_metrics.get("rerank_applied")
                else min(len(retrieved_documents), k),
                "document_conversion_time_ms": round(
                    conversion_time, 2
                ),
                "rerank_time_ms": round(
                    rerank_time, 2
                ),
                **ranking_metrics,
                "retrieval_time_ms": round(
                    total_time, 2
                )
            }
        }

    def retrieve(
        self,
        question: str,
        top_k: Optional[int] = None,
        score_threshold: Optional[float] = None,
        use_reranking: Optional[bool] = None
    ) -> list[dict]:
        """
        Backward-compatible retrieval method.
        """

        result = self.retrieve_with_metrics(
            question=question,
            top_k=top_k,
            score_threshold=score_threshold,
            use_reranking=use_reranking
        )

        return result["documents"]

    def get_documents(
        self,
        question: str,
        top_k: Optional[int] = None
    ) -> list[Document]:
        """Return retrieved LangChain Document objects."""

        results = self.retrieve(
            question=question,
            top_k=top_k
        )

        documents = []

        for result in results:

            metadata = {
                "source": result["source"],
                "page": result["page"],
                "file_path": result["file_path"],
                "score": result["score"],
                "vector_score": result.get("vector_score", result["score"])
            }

            if result.get("rerank_score") is not None:
                metadata["rerank_score"] = result["rerank_score"]

            if result.get("rank") is not None:
                metadata["rank"] = result["rank"]

            if result["start_index"] is not None:
                metadata["start_index"] = result["start_index"]

            documents.append(
                Document(
                    page_content=result["content"],
                    metadata=metadata
                )
            )

        return documents

    def format_context(
        self,
        retrieved_documents: list[dict]
    ) -> str:
        """Format retrieved documents into LLM context."""

        if not retrieved_documents:
            return "No relevant medical information was found."

        context_parts = []

        for index, document in enumerate(
            retrieved_documents,
            start=1
        ):

            source = document.get("source", "Unknown")
            page = document.get("page", "Unknown")
            content = document.get("content", "")

            context_parts.append(
                f"""
[Source {index}]
Document: {source}
Page: {page}

Medical Information:
{content}
""".strip()
            )

        return "\n\n".join(context_parts)

    def get_sources(
        self,
        retrieved_documents: list[dict]
    ) -> list[dict]:
        """Return unique PDF source and page references."""

        sources = []
        seen = set()

        for document in retrieved_documents:

            source = document.get("source", "Unknown")
            page = document.get("page")

            key = (source, page)

            if key in seen:
                continue

            seen.add(key)

            sources.append({
                "source": source,
                "page": page
            })

        return sources


def retrieve_medical_context(
    question: str,
    top_k: int = 5,
    score_threshold: Optional[float] = None,
    use_reranking: Optional[bool] = None
) -> dict:
    """Convenience function for Flask API integration."""

    retriever = MedicalRetriever(
        top_k=top_k,
        score_threshold=score_threshold,
        use_reranking=use_reranking
    )

    retrieval = retriever.retrieve_with_metrics(question)

    documents = retrieval["documents"]

    context_start = time.perf_counter()
    context = retriever.format_context(documents)
    context_time = (
        time.perf_counter() - context_start
    ) * 1000

    sources_start = time.perf_counter()
    sources = retriever.get_sources(documents)
    sources_time = (
        time.perf_counter() - sources_start
    ) * 1000

    return {
        "question": question,
        "retrieved_count": len(documents),
        "documents": documents,
        "context": context,
        "sources": sources,
        "metrics": {
            **retrieval["metrics"],
            "context_format_time_ms": round(context_time, 2),
            "source_format_time_ms": round(sources_time, 2)
        }
    }
