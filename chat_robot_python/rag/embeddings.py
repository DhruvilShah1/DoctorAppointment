
import os

from langchain_core.embeddings import Embeddings
from sentence_transformers import SentenceTransformer


MODEL_NAME = os.getenv(
    "EMBEDDING_MODEL",
    "sentence-transformers/all-MiniLM-L6-v2"
)


class SentenceTransformerEmbeddings(Embeddings):
    """LangChain-compatible embeddings backed by SentenceTransformers."""

    def __init__(self, model_name: str = MODEL_NAME):
        self.model_name = model_name
        self.model = SentenceTransformer(model_name)

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        vectors = self.model.encode(
            texts,
            normalize_embeddings=True,
            convert_to_numpy=True
        )
        return vectors.tolist()

    def embed_query(self, text: str) -> list[float]:
        vector = self.model.encode(
            text,
            normalize_embeddings=True,
            convert_to_numpy=True
        )
        return vector.tolist()


_embedding_model = None


def get_embedding_model() -> SentenceTransformerEmbeddings:
    """Initialize and cache the local SentenceTransformers embedding model."""

    global _embedding_model

    if _embedding_model is None:
        try:
            _embedding_model = SentenceTransformerEmbeddings(MODEL_NAME)
        except Exception as error:
            raise RuntimeError(
                f"Failed to initialize embedding model: {error}"
            ) from error

    return _embedding_model


def generate_embeddings(texts: list[str]) -> list[list[float]]:
    """
    Convert multiple text chunks into numerical vectors.
    """

    if not texts:
        raise ValueError("No text provided for embedding.")

    embeddings = get_embedding_model()

    try:
        vectors = embeddings.embed_documents(texts)

        return vectors

    except Exception as error:
        raise RuntimeError(
            f"Failed to generate document embeddings: {error}"
        ) from error


def generate_query_embedding(query: str) -> list[float]:
    """
    Convert a user's question into a numerical vector.
    """

    if not query or not query.strip():
        raise ValueError("Query cannot be empty.")

    embeddings = get_embedding_model()

    try:
        vector = embeddings.embed_query(query)

        return vector

    except Exception as error:
        raise RuntimeError(
            f"Failed to generate query embedding: {error}"
        ) from error


def get_embedding_dimension() -> int:
    """
    Return the embedding vector dimension.
    """

    embeddings = get_embedding_model()

    test_vector = embeddings.embed_query("Medical RAG test")

    return len(test_vector)
