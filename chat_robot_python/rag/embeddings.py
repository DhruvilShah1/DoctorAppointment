
import os

from dotenv import load_dotenv
from langchain_core.embeddings import Embeddings
from langchain_google_genai import GoogleGenerativeAIEmbeddings

load_dotenv()

MODEL_NAME = os.getenv(
    "EMBEDDING_MODEL",
    "models/gemini-embedding-001"
)


class GeminiEmbeddings(Embeddings):
    """LangChain-compatible Google Gemini embeddings."""

    def __init__(self, model_name: str = MODEL_NAME):
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise RuntimeError(
                "GEMINI_API_KEY is missing from the .env file."
            )

        self.model_name = model_name

        self.model = GoogleGenerativeAIEmbeddings(
            model=model_name,
            google_api_key=api_key
        )

    def embed_documents(
        self,
        texts: list[str]
    ) -> list[list[float]]:
        if not texts:
            return []

        return self.model.embed_documents(texts)

    def embed_query(self, text: str) -> list[float]:
        if not text or not text.strip():
            raise ValueError("Query cannot be empty.")

        return self.model.embed_query(text)


_embedding_model = None


def get_embedding_model() -> GeminiEmbeddings:
    """Initialize and cache Gemini embeddings."""

    global _embedding_model

    if _embedding_model is None:
        try:
            _embedding_model = GeminiEmbeddings(MODEL_NAME)

        except Exception as error:
            raise RuntimeError(
                f"Failed to initialize Gemini embedding model: {error}"
            ) from error

    return _embedding_model


def generate_embeddings(
    texts: list[str]
) -> list[list[float]]:
    """Generate embeddings for document chunks."""

    if not texts:
        raise ValueError("No text provided for embedding.")

    try:
        return get_embedding_model().embed_documents(texts)

    except Exception as error:
        raise RuntimeError(
            f"Failed to generate document embeddings: {error}"
        ) from error


def generate_query_embedding(query: str) -> list[float]:
    """Generate an embedding for a user's question."""

    if not query or not query.strip():
        raise ValueError("Query cannot be empty.")

    try:
        return get_embedding_model().embed_query(query)

    except Exception as error:
        raise RuntimeError(
            f"Failed to generate query embedding: {error}"
        ) from error


def get_embedding_dimension() -> int:
    """Return the Gemini embedding vector dimension."""

    embeddings = get_embedding_model()

    test_vector = embeddings.embed_query("Medical RAG test")

    return len(test_vector)
