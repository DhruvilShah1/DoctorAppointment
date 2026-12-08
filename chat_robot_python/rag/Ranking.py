import logging
import os
import time
from typing import Any

logger = logging.getLogger(__name__)

RERANK_ENABLED = os.getenv(
    "RERANK_ENABLED",
    "true"
).strip().lower() in {"1", "true", "yes", "on"}

RERANK_MODEL = os.getenv(
    "RERANK_MODEL",
    "cross-encoder/ms-marco-MiniLM-L-6-v2"
)

RERANK_CANDIDATE_MULTIPLIER = int(
    os.getenv("RERANK_CANDIDATE_MULTIPLIER", "3")
)

MAX_RERANK_CANDIDATES = int(
    os.getenv("MAX_RERANK_CANDIDATES", "20")
)

_reranker = None
_reranker_load_error = None


def get_reranker():
    """Lazily load and cache the cross-encoder reranker."""

    global _reranker, _reranker_load_error

    if _reranker is not None:
        return _reranker

    if _reranker_load_error is not None:
        return None

    try:
        from sentence_transformers import CrossEncoder

        _reranker = CrossEncoder(RERANK_MODEL)

        logger.info(
            "Loaded reranker model: %s",
            RERANK_MODEL
        )

    except Exception as error:
        _reranker_load_error = error

        logger.warning(
            "Reranker unavailable (%s). Falling back to vector order.",
            error
        )

        return None

    return _reranker


def get_candidate_count(top_k: int) -> int:
    """Return how many vector-search candidates to fetch before reranking."""

    if top_k <= 0:
        return 0

    multiplier = max(1, RERANK_CANDIDATE_MULTIPLIER)

    candidate_count = max(top_k, top_k * multiplier)

    max_candidates = max(top_k, MAX_RERANK_CANDIDATES)

    return min(candidate_count, max_candidates)


def rerank_documents(
    question: str,
    documents: list[dict[str, Any]],
    top_k: int | None = None,
    enabled: bool | None = None
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """
    Rerank retrieved documents with a cross-encoder.

    Returns the reordered documents and ranking metrics. On failure or when
    disabled, returns the original order (sliced to top_k when provided).
    """

    requested_top_k = (
        len(documents)
        if top_k is None
        else max(0, int(top_k))
    )

    use_reranking = RERANK_ENABLED if enabled is None else bool(enabled)

    metrics = {
        "rerank_enabled": use_reranking,
        "rerank_applied": False,
        "rerank_model": RERANK_MODEL if use_reranking else None,
        "rerank_candidate_count": len(documents),
        "rerank_time_ms": 0.0
    }

    if not documents or requested_top_k == 0:
        return [], metrics

    if not use_reranking:
        return list(documents[:requested_top_k]), metrics

    reranker = get_reranker()

    if reranker is None:
        metrics["rerank_error"] = str(_reranker_load_error)
        return list(documents[:requested_top_k]), metrics

    start = time.perf_counter()

    try:
        pairs = [
            (
                question,
                (document.get("content") or "")
            )
            for document in documents
        ]

        scores = reranker.predict(pairs)

        ranked = []

        for document, score in zip(documents, scores):
            ranked_document = dict(document)
            ranked_document["rerank_score"] = float(score)
            ranked.append(ranked_document)

        ranked.sort(
            key=lambda item: item.get("rerank_score", float("-inf")),
            reverse=True
        )

        reranked_documents = ranked[:requested_top_k]

        for index, document in enumerate(reranked_documents, start=1):
            document["rank"] = index

        metrics["rerank_applied"] = True
        metrics["rerank_time_ms"] = round(
            (time.perf_counter() - start) * 1000,
            2
        )

        return reranked_documents, metrics

    except Exception as error:
        logger.exception("Document reranking failed.")

        metrics["rerank_error"] = str(error)
        metrics["rerank_time_ms"] = round(
            (time.perf_counter() - start) * 1000,
            2
        )

        return list(documents[:requested_top_k]), metrics
