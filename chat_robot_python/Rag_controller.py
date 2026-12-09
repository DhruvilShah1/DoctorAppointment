
import os

from datetime import datetime, timezone
from pymongo import MongoClient


# ============================================================
# MONGODB CONFIGURATION
# ============================================================

MONGO_URI = (
    os.getenv("MONGO_URI")
    or os.getenv("MONGODB_URI")
    or os.getenv("MONGODB_URL")
)

MONGO_DATABASE = os.getenv(
    "MONGO_DATABASE",
    "test"
)

RAG_COLLECTION = "rag_settings"


if not MONGO_URI:
    raise RuntimeError(
        "MONGO_URI, MONGODB_URI, or MONGODB_URL is missing from Flask .env"
    )


# ============================================================
# MONGODB CONNECTION
# ============================================================

client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000
)

database = client[MONGO_DATABASE]

rag_collection = database[RAG_COLLECTION]


# ============================================================
# GET RAG SETTINGS
# ============================================================

def get_rag_settings():

    try:

        settings = rag_collection.find_one(
            {"_id": "medical_rag"}
        )

        # Default: RAG disabled
        if settings is None:

            settings = {
                "_id": "medical_rag",
                "enabled": False,
                "updatedBy": None,
                "updatedAt": datetime.now(timezone.utc)
            }

            rag_collection.update_one(
                {"_id": "medical_rag"},
                {
                    "$setOnInsert": settings
                },
                upsert=True
            )

            settings = rag_collection.find_one(
                {"_id": "medical_rag"}
            )

        return {
            "enabled": settings.get("enabled", False),
            "updatedBy": settings.get("updatedBy"),
            "updatedAt": settings.get("updatedAt")
        }

    except Exception as error:

        print(
            "MongoDB RAG Settings Error:",
            str(error),
            flush=True
        )

        raise RuntimeError(
            "Unable to retrieve RAG configuration."
        )


# ============================================================
# CHECK RAG STATUS
# ============================================================

def is_rag_enabled():

    settings = get_rag_settings()

    return settings["enabled"] is True


# ============================================================
# MONGODB CONNECTION CHECK
# ============================================================

def check_rag_database():

    try:

        client.admin.command("ping")

        return True

    except Exception:

        return False
