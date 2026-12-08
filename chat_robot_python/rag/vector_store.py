
import os
import shutil
from pathlib import Path

from dotenv import load_dotenv
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document

from rag.embeddings import get_embedding_model

load_dotenv()

VECTOR_DB_PATH = os.getenv("VECTOR_DB_PATH", "vector_db")


def create_vector_store(
    chunks: list[Document],
    save: bool = True
) -> FAISS:
    if not chunks:
        raise ValueError("No document chunks provided.")

    embeddings = get_embedding_model()

    try:
        vector_store = FAISS.from_documents(
            documents=chunks,
            embedding=embeddings
        )

        if save:
            save_vector_store(vector_store)

        return vector_store

    except Exception as error:
        raise RuntimeError(
            f"Failed to create FAISS database: {error}"
        ) from error


def save_vector_store(
    vector_store: FAISS,
    path: str = VECTOR_DB_PATH
) -> None:
    try:
        Path(path).mkdir(parents=True, exist_ok=True)
        vector_store.save_local(path)

    except Exception as error:
        raise RuntimeError(
            f"Failed to save FAISS database: {error}"
        ) from error


def load_vector_store(
    path: str = VECTOR_DB_PATH
) -> FAISS:
    directory = Path(path)

    index_file = directory / "index.faiss"
    metadata_file = directory / "index.pkl"

    if not index_file.exists() or not metadata_file.exists():
        raise FileNotFoundError(
            f"FAISS index files are missing from: {path}"
        )

    embeddings = get_embedding_model()

    try:
        vector_store = FAISS.load_local(
            folder_path=str(directory),
            embeddings=embeddings,
            allow_dangerous_deserialization=True
        )

        index_dimension = vector_store.index.d
        embedding_dimension = len(
            embeddings.embed_query("Medical RAG test")
        )

        if index_dimension != embedding_dimension:
            raise RuntimeError(
                f"FAISS dimension mismatch: index={index_dimension}, "
                f"embedding={embedding_dimension}. "
                "Re-ingest your PDFs."
            )

        return vector_store

    except Exception as error:
        raise RuntimeError(
            f"Failed to load FAISS database: {error}"
        ) from error


def search_similar_documents(
    query: str,
    vector_store: FAISS = None,
    k: int = 5
) -> list[Document]:
    if not query or not query.strip():
        raise ValueError("Search query cannot be empty.")

    if k <= 0:
        raise ValueError("k must be greater than zero.")

    if vector_store is None:
        vector_store = load_vector_store()

    try:
        return vector_store.similarity_search(query=query, k=k)

    except Exception as error:
        raise RuntimeError(
            f"FAISS similarity search failed: {error}"
        ) from error


def search_with_scores(
    query: str,
    vector_store: FAISS = None,
    k: int = 5
) -> list[tuple[Document, float]]:
    if not query or not query.strip():
        raise ValueError("Search query cannot be empty.")

    if k <= 0:
        raise ValueError("k must be greater than zero.")

    if vector_store is None:
        vector_store = load_vector_store()

    try:
        return vector_store.similarity_search_with_score(
            query=query,
            k=k
        )

    except Exception as error:
        raise RuntimeError(
            f"FAISS similarity search failed: {error}"
        ) from error


def delete_vector_store(
    path: str = VECTOR_DB_PATH
) -> None:
    directory = Path(path)

    if directory.exists() and directory.is_dir():
        shutil.rmtree(directory)
