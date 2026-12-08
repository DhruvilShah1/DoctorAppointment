
import logging

import pymupdf as fitz
from pathlib import Path
from langchain_core.documents import Document

logger = logging.getLogger(__name__)


def extract_page_content(page):
    """
    Extract normal text and tables from a PDF page.

    Tables are converted into Markdown so that
    headers, rows and columns remain understandable
    to the RAG pipeline.
    """

    content_parts = []

    # -----------------------------------------
    # 1. Extract normal page text
    # -----------------------------------------

    page_text = page.get_text("text").strip()

    if page_text:
        content_parts.append(
            "PAGE TEXT:\n" + page_text
        )

    # -----------------------------------------
    # 2. Extract tables
    # -----------------------------------------

    try:
        tables = page.find_tables()

        for table_index, table in enumerate(
            tables.tables,
            start=1
        ):

            rows = table.extract()

            if not rows:
                continue

            # Remove completely empty rows
            rows = [
                [
                    str(cell).strip() if cell is not None else ""
                    for cell in row
                ]
                for row in rows
            ]

            rows = [
                row for row in rows
                if any(cell for cell in row)
            ]

            if not rows:
                continue

            content_parts.append(
                f"\nTABLE {table_index}:"
            )

            # ---------------------------------
            # Convert table into Markdown
            # ---------------------------------

            header = rows[0]

            # Handle empty header cells
            header = [
                cell if cell else f"Column {i + 1}"
                for i, cell in enumerate(header)
            ]

            content_parts.append(
                "| " + " | ".join(header) + " |"
            )

            content_parts.append(
                "| " + " | ".join(
                    ["---"] * len(header)
                ) + " |"
            )

            for row in rows[1:]:

                # Ensure every row has the same
                # number of columns as the header
                row = row[:len(header)]

                while len(row) < len(header):
                    row.append("")

                content_parts.append(
                    "| " + " | ".join(row) + " |"
                )

    except Exception as error:
        logger.warning("Table extraction failed: %s", error)

    return "\n\n".join(content_parts)


def load_pdf(pdf_path: str) -> list[Document]:
    """
    Extract text and tables from a single PDF.
    Each page becomes a LangChain Document.
    """

    pdf_path = Path(pdf_path)

    if not pdf_path.exists():
        raise FileNotFoundError(
            f"PDF file not found: {pdf_path}"
        )

    if pdf_path.suffix.lower() != ".pdf":
        raise ValueError(
            "Only PDF files are supported."
        )

    documents = []

    try:

        with fitz.open(pdf_path) as pdf:

            for page_number, page in enumerate(
                pdf,
                start=1
            ):

                content = extract_page_content(page)

                if not content.strip():
                    continue

                document = Document(
                    page_content=content,
                    metadata={
                        "source": pdf_path.name,
                        "file_path": str(pdf_path.resolve()),
                        "page": page_number
                    }
                )

                documents.append(document)

    except Exception as error:

        raise RuntimeError(
            f"Error processing PDF {pdf_path.name}: {error}"
        ) from error

    return documents


def load_pdfs(directory: str) -> list[Document]:
    """
    Load all PDF files from a directory.
    Extract normal text and tables.
    """

    directory = Path(directory)

    if not directory.exists():
        raise FileNotFoundError(
            f"Directory not found: {directory}"
        )

    if not directory.is_dir():
        raise NotADirectoryError(
            f"Not a directory: {directory}"
        )

    pdf_files = sorted(
        directory.glob("*.pdf")
    )

    if not pdf_files:
        raise FileNotFoundError(
            f"No PDF files found in {directory}"
        )

    all_documents = []

    for pdf_path in pdf_files:

        logger.info("Loading PDF: %s", pdf_path.name)

        documents = load_pdf(
            str(pdf_path)
        )

        all_documents.extend(documents)

        logger.info(
            "Extracted %d pages from %s",
            len(documents),
            pdf_path.name
        )

    logger.info(
        "Total PDF pages extracted: %d",
        len(all_documents)
    )

    return all_documents
