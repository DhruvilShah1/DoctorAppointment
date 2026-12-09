
import os

from pymongo import MongoClient


# ==========================================
# MONGODB CONNECTION
# ==========================================

MONGO_URI = os.getenv("MONGO_URI")

MONGO_DATABASE = os.getenv(
    "MONGO_DATABASE",
    "test"
)

if not MONGO_URI:
    raise RuntimeError("MONGO_URI is missing from .env")


client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000
)

db = client[MONGO_DATABASE]

rag_collection = db["rag_settings"]


# ==========================================
# CHECK RAG STATUS
# ==========================================

def is_rag_enabled():

    try:

        rag = rag_collection.find_one()

        if not rag:
            return False

        return rag.get("enabled", False) is True

    except Exception as error:

        print("RAG configuration error:", error)

        # Fail closed: never allow RAG if
        # configuration cannot be verified.
        raise RuntimeError(
            "Unable to verify RAG configuration."
        )
