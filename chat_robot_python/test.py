
import os
import json
import time
import random
import logging
import re

from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

import requests
import pandas as pd
from dotenv import load_dotenv
from datasets import Dataset

from ragas import evaluate
from ragas.metrics import (
    faithfulness,
    answer_relevancy,
    context_precision,
    context_recall
)
from ragas.run_config import RunConfig

from langchain_ollama import ChatOllama
from langchain_huggingface import HuggingFaceEmbeddings


# =========================================================
# 1. CONFIGURATION
# =========================================================

BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR / ".env")

# Ollama configuration
OLLAMA_BASE_URL = os.getenv(
    "OLLAMA_BASE_URL",
    "http://localhost:11434"
).rstrip("/")

OLLAMA_MODEL = os.getenv(
    "OLLAMA_MODEL",
    "qwen2.5vl:3b"
)

OLLAMA_NUM_CTX = int(
    os.getenv("OLLAMA_NUM_CTX", "4096")
)

OLLAMA_NUM_PREDICT = int(
    os.getenv("OLLAMA_NUM_PREDICT", "512")
)

OLLAMA_KEEP_ALIVE = os.getenv(
    "OLLAMA_KEEP_ALIVE",
    "10m"
)

OLLAMA_TIMEOUT = int(
    os.getenv("OLLAMA_TIMEOUT", "600")
)

# RAG API configuration
RAG_API_URL = os.getenv(
    "RAG_API_URL",
    "http://localhost:5000/api/chat/test"
)

QUESTION_COUNT = int(
    os.getenv("TEST_QUESTION_COUNT", "15")
)

RAG_TOP_K = int(
    os.getenv("RAG_TOP_K", "4")
)

RAG_CONCURRENCY = int(
    os.getenv("RAG_CONCURRENCY", "2")
)

# Ragas configuration
RAGAS_MAX_WORKERS = int(
    os.getenv("RAGAS_MAX_WORKERS", "1")
)

RAGAS_BATCH_SIZE = int(
    os.getenv("RAGAS_BATCH_SIZE", "2")
)

# Question generation configuration
MAX_GENERATION_ATTEMPTS = int(
    os.getenv("MAX_GENERATION_ATTEMPTS", "30")
)

# Document configuration
CHUNK_SIZE = int(
    os.getenv("CHUNK_SIZE", "1000")
)

CHUNK_OVERLAP = int(
    os.getenv("CHUNK_OVERLAP", "200")
)

EMBEDDING_MODEL = os.getenv(
    "EMBEDDING_MODEL",
    "sentence-transformers/all-MiniLM-L6-v2"
)

PDF_DIRECTORY = Path(
    os.getenv(
        "PDF_DIRECTORY",
        str(BASE_DIR / "data" / "medical_documents")
    )
)

OUTPUT_DIRECTORY = BASE_DIR / "evaluation_results"

OUTPUT_DIRECTORY.mkdir(
    parents=True,
    exist_ok=True
)

if QUESTION_COUNT < 1:
    raise ValueError(
        "TEST_QUESTION_COUNT must be at least 1"
    )

if MAX_GENERATION_ATTEMPTS < 1:
    raise ValueError(
        "MAX_GENERATION_ATTEMPTS must be at least 1"
    )

if RAG_CONCURRENCY < 1:
    raise ValueError(
        "RAG_CONCURRENCY must be at least 1"
    )


# =========================================================
# 2. LOGGING
# =========================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)

logger = logging.getLogger(__name__)


# =========================================================
# 3. PDF MODULES
# =========================================================

from rag.pdf_loader import load_pdfs
from rag.text_splitter import split_documents


# =========================================================
# 4. INITIALIZE OLLAMA
# =========================================================

def create_ollama_model(temperature=0.0):

    return ChatOllama(
        model=OLLAMA_MODEL,
        base_url=OLLAMA_BASE_URL,
        temperature=temperature,
        num_ctx=OLLAMA_NUM_CTX,
        num_predict=OLLAMA_NUM_PREDICT,
        keep_alive=OLLAMA_KEEP_ALIVE,
        client_kwargs={
            "timeout": OLLAMA_TIMEOUT
        }
    )


# Separate configurations for generation and evaluation.
# Both use the same local Ollama model.

question_llm = create_ollama_model(
    temperature=0.1
)

ragas_llm = create_ollama_model(
    temperature=0.0
)


# =========================================================
# 5. CHECK OLLAMA CONNECTION
# =========================================================

def check_ollama():

    logger.info("Checking Ollama connection...")

    try:

        response = requests.get(
            f"{OLLAMA_BASE_URL}/api/tags",
            timeout=10
        )

        response.raise_for_status()

        models = response.json().get(
            "models",
            []
        )

        available_models = [
            model.get("name", "")
            for model in models
        ]

        logger.info(
            "Available Ollama models: %s",
            available_models
        )

        if OLLAMA_MODEL not in available_models:

            raise RuntimeError(
                f"Model '{OLLAMA_MODEL}' is not installed. "
                f"Run: ollama pull {OLLAMA_MODEL}"
            )

        logger.info(
            "Ollama connected successfully. Model: %s",
            OLLAMA_MODEL
        )

    except requests.RequestException as error:

        raise RuntimeError(
            "Cannot connect to Ollama. "
            "Make sure Ollama is running at "
            f"{OLLAMA_BASE_URL}. Error: {error}"
        )


# =========================================================
# 6. LOAD AND CHUNK DOCUMENTS
# =========================================================

def load_medical_chunks():

    logger.info("Loading medical PDFs...")

    documents = load_pdfs(
        str(PDF_DIRECTORY)
    )

    if not documents:
        raise ValueError(
            "No medical PDFs found."
        )

    chunks = split_documents(
        documents,
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP
    )

    if not chunks:
        raise ValueError(
            "No document chunks generated."
        )

    logger.info(
        "PDF pages: %s",
        len(documents)
    )

    logger.info(
        "Chunks: %s",
        len(chunks)
    )

    return chunks


# =========================================================
# 7. EXTRACT CHUNK INFORMATION
# =========================================================

def extract_chunk_info(chunk):

    content = getattr(
        chunk,
        "page_content",
        ""
    )

    metadata = getattr(
        chunk,
        "metadata",
        {}
    ) or {}

    return {
        "content": content,
        "filename": str(
            metadata.get(
                "source",
                "Unknown document"
            )
        ),
        "page": str(
            metadata.get(
                "page",
                "Unknown page"
            )
        )
    }


# =========================================================
# 8. PARSE JSON FROM OLLAMA RESPONSE
# =========================================================

def parse_json_response(raw):

    raw = str(raw).strip()

    # Remove Markdown code fences.
    raw = re.sub(
        r"^```(?:json)?\s*",
        "",
        raw,
        flags=re.IGNORECASE
    )

    raw = re.sub(
        r"\s*```$",
        "",
        raw
    )

    # Extract JSON object if additional text exists.
    match = re.search(
        r"\{.*\}",
        raw,
        flags=re.DOTALL
    )

    if not match:
        raise ValueError(
            "No JSON object found in Ollama response."
        )

    return json.loads(
        match.group(0)
    )


# =========================================================
# 9. GENERATE ONE QUESTION USING OLLAMA
# =========================================================

def generate_one_question(chunk, chunk_index):

    info = extract_chunk_info(chunk)

    content = info["content"]

    if len(content.strip()) < 100:
        return None

    prompt = f"""
You are creating a high-quality evaluation dataset
for a medical Retrieval-Augmented Generation system.

Create exactly ONE question and ONE reference answer.

STRICT RULES:

1. Use only information from the provided excerpt.
2. The question must be answerable from the excerpt.
3. The reference answer must be factually supported.
4. Avoid vague or generic questions.
5. Avoid questions requiring external information.
6. Do not create personalized medical advice.
7. Avoid medication dosage or prescription questions.
8. Prefer specific factual questions.
9. The reference answer must be concise and complete.
10. Do not invent medical facts.
11. Return only valid JSON.
12. Do not include explanations outside the JSON.

Document: {info["filename"]}
Page: {info["page"]}

EXCERPT:

{content}

Return exactly this JSON structure:

{{
    "question": "Your question",
    "reference_answer": "Your answer"
}}
"""

    for retry in range(3):

        try:

            response = question_llm.invoke(
                prompt
            )

            raw = response.content

            if not raw:
                return None

            data = parse_json_response(
                raw
            )

            question = str(
                data.get(
                    "question",
                    ""
                )
            ).strip()

            reference_answer = str(
                data.get(
                    "reference_answer",
                    ""
                )
            ).strip()

            if not question or not reference_answer:
                return None

            return {
                "question": question,
                "reference_answer": reference_answer,
                "source_filename": info["filename"],
                "source_page": info["page"],
                "source_chunk": content
            }

        except Exception as error:

            logger.warning(
                "Ollama question generation error "
                "for chunk %s: %s",
                chunk_index,
                error
            )

            if retry == 2:
                return None

            time.sleep(2 ** retry)

    return None


# =========================================================
# 10. GENERATE UNIQUE QUESTIONS
# =========================================================

def generate_questions(chunks):

    logger.info(
        "Generating %s questions using Ollama...",
        QUESTION_COUNT
    )

    questions = []

    seen = set()

    chunk_indices = list(
        range(len(chunks))
    )

    random.shuffle(
        chunk_indices
    )

    attempts = 0

    while (
        len(questions) < QUESTION_COUNT
        and attempts < MAX_GENERATION_ATTEMPTS
    ):

        if not chunk_indices:

            logger.warning(
                "All chunks tried. Reshuffling."
            )

            chunk_indices = list(
                range(len(chunks))
            )

            random.shuffle(
                chunk_indices
            )

        chunk_index = chunk_indices.pop(0)

        attempts += 1

        logger.info(
            "Question %s/%s | Attempt %s/%s",
            len(questions) + 1,
            QUESTION_COUNT,
            attempts,
            MAX_GENERATION_ATTEMPTS
        )

        generated = generate_one_question(
            chunks[chunk_index],
            chunk_index
        )

        if not generated:
            continue

        normalized = re.sub(
            r"\s+",
            " ",
            generated["question"].lower().strip()
        )

        if normalized in seen:

            logger.info(
                "Duplicate question skipped."
            )

            continue

        seen.add(normalized)

        questions.append(
            generated
        )

        logger.info(
            "Successfully generated %s/%s questions",
            len(questions),
            QUESTION_COUNT
        )

    if len(questions) < QUESTION_COUNT:

        logger.warning(
            "Only %s questions generated. Requested %s.",
            len(questions),
            QUESTION_COUNT
        )

    if not questions:

        raise RuntimeError(
            "No questions generated by Ollama."
        )

    return questions


# =========================================================
# 11. SAVE GENERATED QUESTIONS
# =========================================================

def save_generated_questions(questions):

    path = (
        OUTPUT_DIRECTORY /
        "generated_questions.json"
    )

    with open(
        path,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            questions,
            file,
            indent=4,
            ensure_ascii=False
        )

    logger.info(
        "Questions saved: %s",
        path
    )


# =========================================================
# 12. CALL RAG API
# =========================================================

def call_rag_api(question):

    response = requests.post(
        RAG_API_URL,
        json={
            "question": question,
            "top_k": RAG_TOP_K,
            "use_reranking": True
        },
        timeout=900
    )

    response.raise_for_status()

    result = response.json()

    if not result.get("success"):

        raise RuntimeError(
            result.get(
                "error",
                "RAG API failed."
            )
        )

    return {
        "answer": result.get(
            "answer",
            ""
        ),
        "contexts": result.get(
            "retrieved_contexts",
            []
        ),
        "sources": result.get(
            "sources",
            []
        ),
        "performance": result.get(
            "performance",
            {}
        )
    }


# =========================================================
# 13. PROCESS QUESTION
# =========================================================

def process_question(index, item, total):

    logger.info(
        "Testing question %s/%s",
        index,
        total
    )

    try:

        result = call_rag_api(
            item["question"]
        )

        return {
            **item,
            "answer": result["answer"],
            "contexts": result["contexts"],
            "sources": result["sources"],
            "performance": result["performance"],
            "success": True,
            "error": None
        }

    except Exception as error:

        logger.exception(
            "Question %s failed",
            index
        )

        return {
            **item,
            "answer": "",
            "contexts": [],
            "sources": [],
            "performance": {},
            "success": False,
            "error": str(error)
        }


# =========================================================
# 14. TEST RAG API CONCURRENTLY
# =========================================================

def run_test_questions(questions):

    logger.info(
        "Testing %s questions | Concurrency=%s",
        len(questions),
        RAG_CONCURRENCY
    )

    indexed = list(
        enumerate(
            questions,
            start=1
        )
    )

    with ThreadPoolExecutor(
        max_workers=RAG_CONCURRENCY
    ) as executor:

        results = list(
            executor.map(
                lambda pair: process_question(
                    pair[0],
                    pair[1],
                    len(questions)
                ),
                indexed
            )
        )

    return results


# =========================================================
# 15. SAVE API RESULTS
# =========================================================

def save_question_results(results):

    path = (
        OUTPUT_DIRECTORY /
        "question_results.csv"
    )

    rows = []

    for item in results:

        rows.append({

            "question": item["question"],

            "reference_answer": item["reference_answer"],

            "answer": item["answer"],

            "source_filename": item["source_filename"],

            "source_page": item["source_page"],

            "success": item["success"],

            "error": item["error"],

            "contexts": json.dumps(
                item["contexts"],
                ensure_ascii=False
            ),

            "sources": json.dumps(
                item["sources"],
                ensure_ascii=False,
                default=str
            ),

            "performance": json.dumps(
                item["performance"],
                ensure_ascii=False,
                default=str
            )
        })

    pd.DataFrame(
        rows
    ).to_csv(
        path,
        index=False,
        encoding="utf-8-sig"
    )

    logger.info(
        "API results saved: %s",
        path
    )


# =========================================================
# 16. PREPARE RAGAS DATASET
# =========================================================

def prepare_dataset(results):

    rows = []

    for item in results:

        if not item["success"]:
            continue

        if not item["answer"].strip():
            continue

        if not item["contexts"]:
            continue

        rows.append({

            "question": item["question"],

            "answer": item["answer"],

            "contexts": item["contexts"],

            "ground_truth": item["reference_answer"]

        })

    if not rows:

        raise ValueError(
            "No valid Ragas evaluation data."
        )

    logger.info(
        "Ragas dataset size: %s",
        len(rows)
    )

    return Dataset.from_list(
        rows
    )


# =========================================================
# 17. INITIALIZE EVALUATION MODELS
# =========================================================

def initialize_evaluation_models():

    logger.info(
        "Initializing local Ollama evaluator..."
    )

    llm = ragas_llm

    embeddings = HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL
    )

    return llm, embeddings


# =========================================================
# 18. RUN RAGAS
# =========================================================

def run_ragas_evaluation(dataset):

    logger.info(
        "Starting Ragas evaluation using Ollama..."
    )

    logger.info(
        "Evaluation model: %s",
        OLLAMA_MODEL
    )

    llm, embeddings = initialize_evaluation_models()

    metrics = [
        faithfulness,
        answer_relevancy,
        context_precision,
        context_recall
    ]

    # Reduce answer relevancy generation complexity.
    try:

        answer_relevancy.strictness = 1

    except Exception:
        pass

    run_config = RunConfig(
        max_workers=RAGAS_MAX_WORKERS,
        timeout=180,
        max_retries=2
    )

    start = time.perf_counter()

    score = evaluate(
        dataset=dataset,
        metrics=metrics,
        llm=llm,
        embeddings=embeddings,
        batch_size=RAGAS_BATCH_SIZE,
        run_config=run_config
    )

    elapsed = (
        time.perf_counter() - start
    )

    logger.info(
        "Ragas completed in %.2f seconds",
        elapsed
    )

    return score


# =========================================================
# 19. SAVE RAGAS RESULTS
# =========================================================

def save_ragas_results(score):

    score_df = score.to_pandas()

    csv_path = (
        OUTPUT_DIRECTORY /
        "ragas_scores.csv"
    )

    score_df.to_csv(
        csv_path,
        index=False,
        encoding="utf-8-sig"
    )

    json_path = (
        OUTPUT_DIRECTORY /
        "ragas_scores.json"
    )

    with open(
        json_path,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            score_df.to_dict(
                orient="records"
            ),
            file,
            indent=4,
            ensure_ascii=False,
            default=str
        )

    logger.info(
        "Ragas results saved."
    )

    return score_df


# =========================================================
# 20. PRINT SUMMARY
# =========================================================

def print_summary(score_df, results):

    successful = sum(
        item["success"]
        for item in results
    )

    failed = (
        len(results) - successful
    )

    logger.info("=" * 60)

    logger.info(
        "MEDICAL RAG EVALUATION"
    )

    logger.info("=" * 60)

    logger.info(
        "Total questions: %s",
        len(results)
    )

    logger.info(
        "Successful: %s",
        successful
    )

    logger.info(
        "Failed: %s",
        failed
    )

    if score_df.empty:
        return

    numeric_df = score_df.select_dtypes(
        include="number"
    )

    if numeric_df.empty:
        return

    average_scores = numeric_df.mean(
        skipna=True
    )

    logger.info("-" * 60)

    for metric, value in average_scores.items():

        if pd.isna(value):
            continue

        logger.info(
            "%s: %.4f (%.2f%%)",
            metric,
            value,
            value * 100
        )

    logger.info("-" * 60)


# =========================================================
# 21. MAIN
# =========================================================

def main():

    total_start = time.perf_counter()

    timings = {}

    # Step 1: Check Ollama

    start = time.perf_counter()

    check_ollama()

    timings["Ollama connection"] = (
        time.perf_counter() - start
    )

    # Step 2: Load PDFs

    start = time.perf_counter()

    chunks = load_medical_chunks()

    timings["PDF loading"] = (
        time.perf_counter() - start
    )

    # Step 3: Generate questions using Ollama

    start = time.perf_counter()

    questions = generate_questions(
        chunks
    )

    timings["Question generation"] = (
        time.perf_counter() - start
    )

    save_generated_questions(
        questions
    )

    # Step 4: Test RAG API

    start = time.perf_counter()

    results = run_test_questions(
        questions
    )

    timings["RAG API testing"] = (
        time.perf_counter() - start
    )

    save_question_results(
        results
    )

    # Step 5: Prepare Ragas dataset

    start = time.perf_counter()

    dataset = prepare_dataset(
        results
    )

    timings["Dataset preparation"] = (
        time.perf_counter() - start
    )

    # Step 6: Evaluate using Ollama

    start = time.perf_counter()

    score = run_ragas_evaluation(
        dataset
    )

    timings["Ragas evaluation"] = (
        time.perf_counter() - start
    )

    # Step 7: Save metrics

    score_df = save_ragas_results(
        score
    )

    # Step 8: Print summary

    print_summary(
        score_df,
        results
    )

    # Step 9: Timing summary

    total_time = (
        time.perf_counter() - total_start
    )

    logger.info("=" * 60)

    logger.info(
        "TIME BREAKDOWN"
    )

    logger.info("=" * 60)

    for stage, duration in timings.items():

        logger.info(
            "%s: %.2f seconds (%.2f minutes)",
            stage,
            duration,
            duration / 60
        )

    logger.info("-" * 60)

    logger.info(
        "Total time: %.2f seconds (%.2f minutes)",
        total_time,
        total_time / 60
    )

    logger.info(
        "Results: %s",
        OUTPUT_DIRECTORY
    )

    logger.info("=" * 60)


# =========================================================
# 22. ENTRY POINT
# =========================================================

if __name__ == "__main__":

    try:

        main()

    except KeyboardInterrupt:

        logger.warning(
            "Evaluation stopped."
        )

    except Exception:

        logger.exception(
            "Evaluation failed."
        )
