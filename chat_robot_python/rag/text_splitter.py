
import logging

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document

logger = logging.getLogger(__name__)


# Default chunk configuration
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 200


def split_documents(
    documents: list[Document],
    chunk_size: int = CHUNK_SIZE,
    chunk_overlap: int = CHUNK_OVERLAP
) -> list[Document]:
    """
    Split LangChain documents into smaller chunks.

    Each chunk retains the original document metadata,
    including PDF source and page number.
    """

    if not documents:
        raise ValueError("No documents provided for splitting.")

    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than 0.")

    if chunk_overlap < 0:
        raise ValueError("chunk_overlap cannot be negative.")

    if chunk_overlap >= chunk_size:
        raise ValueError(
            "chunk_overlap must be smaller than chunk_size."
        )

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=[
            "\n\n",
            "\n",
            ". ",
            " ",
            ""
        ],
        length_function=len,
        add_start_index=True
    )

    chunks = text_splitter.split_documents(documents)

    logger.info(
        "Text splitting completed | Documents/pages: %d | "
        "Chunks: %d | Chunk size: %d | Overlap: %d",
        len(documents),
        len(chunks),
        chunk_size,
        chunk_overlap
    )

    return chunks


def get_chunk_statistics(
    chunks: list[Document]
) -> dict:
    """
    Return useful statistics about generated chunks.
    """

    if not chunks:
        return {
            "total_chunks": 0,
            "average_chunk_length": 0,
            "minimum_chunk_length": 0,
            "maximum_chunk_length": 0
        }

    lengths = [
        len(chunk.page_content)
        for chunk in chunks
    ]

    return {
        "total_chunks": len(chunks),
        "average_chunk_length": round(
            sum(lengths) / len(lengths), 2
        ),
        "minimum_chunk_length": min(lengths),
        "maximum_chunk_length": max(lengths)
    }
