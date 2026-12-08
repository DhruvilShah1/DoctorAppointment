
import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document

from rag.embeddings import get_embedding_model

logger = logging.getLogger(__name__)

load_dotenv()

VECTOR_DB_PATH = os.getenv(
    "VECTOR_DB_PATH",
    "vector_db"
)


def create_vector_store(
    chunks: list[Document],
    save: bool = True
) -> FAISS:
    """
    Create a FAISS vector database from document chunks.
    """

    if not chunks:
        raise ValueError("No document chunks provided.")

    embeddings = get_embedding_model()

    try:
        vector_store = FAISS.from_documents(
            documents=chunks,
            embedding=embeddings
        )

        logger.info("FAISS vector database created successfully.")

        if save:
            save_vector_store(vector_store)

        return vector_store

    except Exception as error:
        raise RuntimeError(
            f"Failed to create FAISS vector database: {error}"
        ) from error


def save_vector_store(
    vector_store: FAISS,
    path: str = VECTOR_DB_PATH
) -> None:
    """
    Save the FAISS index and document metadata locally.
    """

    try:
        Path(path).mkdir(
            parents=True,
            exist_ok=True
        )

        vector_store.save_local(path)

        logger.info("FAISS database saved at: %s", path)

    except Exception as error:
        raise RuntimeError(
            f"Failed to save FAISS database: {error}"
        ) from error


def load_vector_store(
    path: str = VECTOR_DB_PATH
) -> FAISS:
    """
    Load an existing FAISS vector database.
    """

    if not Path(path).exists():
        raise FileNotFoundError(
            f"FAISS database not found at: {path}"
        )

    index_file = Path(path) / "index.faiss"
    metadata_file = Path(path) / "index.pkl"

    if not index_file.exists() or not metadata_file.exists():
        raise FileNotFoundError(
            f"FAISS index files are missing from: {path}"
        )

    embeddings = get_embedding_model()

    try:
        vector_store = FAISS.load_local(
            folder_path=path,
            embeddings=embeddings,
            allow_dangerous_deserialization=True
        )

        index_dimension = getattr(
            getattr(vector_store, "index", None),
            "d",
            None
        )
        embedding_dimension = len(
            embeddings.embed_query("Medical RAG test")
        )

        if (
            index_dimension is not None
            and index_dimension != embedding_dimension
        ):
            raise RuntimeError(
                "FAISS index dimension mismatch: "
                f"index={index_dimension}, "
                f"embedding={embedding_dimension}. "
                "Re-ingest the medical PDFs to rebuild the index."
            )

        logger.info("FAISS database loaded successfully.")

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
    """
    Search FAISS for the most relevant medical chunks.
    """

    if not query or not query.strip():
        raise ValueError("Search query cannot be empty.")

    if k <= 0:
        raise ValueError("k must be greater than zero.")

    if vector_store is None:
        vector_store = load_vector_store()

    try:
        results = vector_store.similarity_search(
            query=query,
            k=k
        )

        return results

    except Exception as error:
        raise RuntimeError(
            f"FAISS similarity search failed: {error}"
        ) from error


def search_with_scores(
    query: str,
    vector_store: FAISS = None,
    k: int = 5
) -> list[tuple[Document, float]]:
    """
    Search FAISS and return documents with distance scores.
    Lower distance generally means greater similarity.
    """

    if not query or not query.strip():
        raise ValueError("Search query cannot be empty.")

    if k <= 0:
        raise ValueError("k must be greater than zero.")

    if vector_store is None:
        vector_store = load_vector_store()

    try:
        results = vector_store.similarity_search_with_score(
            query=query,
            k=k
        )

        return results

    except Exception as error:
        raise RuntimeError(
            f"FAISS similarity search failed: {error}"
        ) from error


def delete_vector_store(
    path: str = VECTOR_DB_PATH
) -> None:
    """
    Delete the local FAISS database directory.
    """

    import shutil

    directory = Path(path)

    if directory.exists() and directory.is_dir():
        shutil.rmtree(directory)

        logger.info("FAISS database deleted: %s", path)
