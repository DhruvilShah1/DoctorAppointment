import os
import unittest
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

os.environ.setdefault("ACCESS_TOKEN_SECRET", "test-access-secret-for-rag-admin")
os.environ.setdefault("FLASK_SECRET_KEY", "test-flask-secret-for-rag-admin")

import jwt
import app as rag_app


class RagAdminTests(unittest.TestCase):
    def setUp(self):
        rag_app.app.testing = True
        self.client = rag_app.app.test_client()
        self.database_patch = patch.object(
            rag_app, "get_mongo_database", return_value=None
        )
        self.database_patch.start()
        rag_app._rag_enabled_memory = True

    def tearDown(self):
        self.database_patch.stop()

    def admin_headers(self, role="admin", secret=None, expires_in=5):
        token = jwt.encode(
            {
                "id": "test-admin",
                "email": "admin@example.test",
                "role": role,
                "exp": datetime.now(timezone.utc) + timedelta(minutes=expires_in),
            },
            secret or rag_app.ACCESS_TOKEN_SECRET,
            algorithm="HS256",
        )
        return {"Authorization": f"Bearer {token}"}

    def test_only_admin_tokens_can_read_rag_status(self):
        self.assertEqual(self.client.get("/api/rag/status").status_code, 401)
        self.assertEqual(
            self.client.get(
                "/api/rag/status", headers=self.admin_headers(role="user")
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.get(
                "/api/rag/status",
                headers=self.admin_headers(
                    secret="different-signing-secret-used-only-for-tests"
                ),
            ).status_code,
            401,
        )
        self.assertEqual(
            self.client.get(
                "/api/rag/status",
                headers=self.admin_headers(expires_in=-5),
            ).status_code,
            401,
        )

    def test_admin_can_toggle_rag_and_disabled_routes_are_blocked(self):
        headers = self.admin_headers(role="Admin")
        status = self.client.get("/api/rag/status", headers=headers)
        self.assertEqual(status.status_code, 200)
        self.assertTrue(status.json["enabled"])

        disabled = self.client.patch(
            "/api/rag/toggle", json={"enabled": False}, headers=headers
        )
        self.assertEqual(disabled.status_code, 200)
        self.assertFalse(disabled.json["enabled"])
        self.assertEqual(
            self.client.post(
                "/api/chat/test", json={"question": "hello"}
            ).status_code,
            503,
        )
        self.assertEqual(self.client.get("/api/documents").status_code, 503)

        enabled = self.client.patch(
            "/api/rag/toggle", json={"enabled": True}, headers=headers
        )
        self.assertEqual(enabled.status_code, 200)
        self.assertTrue(enabled.json["enabled"])

    def test_missing_shared_secret_fails_closed(self):
        headers = self.admin_headers()
        with patch.object(rag_app, "ACCESS_TOKEN_SECRET", None):
            response = self.client.get("/api/rag/status", headers=headers)
        self.assertEqual(response.status_code, 503)


if __name__ == "__main__":
    unittest.main()
