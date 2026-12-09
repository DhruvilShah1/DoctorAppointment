
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  BrainCircuit,
  Power,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useAuth } from "./AuthProvider";

const RagAdminPage = () => {

  const { accessToken } = useAuth();

  const API = import.meta.env.VITE_BACKEND_URL;

  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // ==========================================
  // FETCH RAG STATUS
  // ==========================================

  const fetchRagStatus = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/api/rag/status`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch RAG status");
      }

      setEnabled(data.enabled);

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);
    }
  };


  // ==========================================
  // ENABLE / DISABLE RAG
  // ==========================================

  const toggleRag = async () => {

    try {

      setUpdating(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API}/api/rag/toggle`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },

          body: JSON.stringify({
            enabled: !enabled,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update RAG");
      }

      setEnabled(data.enabled);
      setMessage(data.message);

    } catch (err) {

      setError(err.message);

    } finally {

      setUpdating(false);
    }
  };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    if (accessToken) {
      fetchRagStatus();
    }

  }, [accessToken]);


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (
      <div className="flex items-center justify-center min-h-[400px]">

        <Loader2 className="animate-spin text-blue-600" size={30} />

        <span className="ml-3 text-gray-500">
          Loading RAG configuration...
        </span>

      </div>
    );
  }


  // ==========================================
  // UI
  // ==========================================

  return (

    <div className="min-h-screen bg-gray-50 p-6">

      <div className="max-w-5xl mx-auto">

        {/* HEADER */}

        <div className="mb-8">

          <div className="flex items-center gap-3">

            <div className="p-3 bg-blue-100 rounded-xl">
              <BrainCircuit className="text-blue-600" size={28} />
            </div>

            <div>

              <h1 className="text-2xl font-bold text-gray-900">
                Medical RAG Control
              </h1>

              <p className="text-sm text-gray-500 mt-1">
                Manage your medical AI document retrieval system.
              </p>

            </div>

          </div>

        </div>


        {/* MAIN CARD */}

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">

          <div className="flex items-center justify-between flex-wrap gap-4">

            <div className="flex items-center gap-3">

              <div className="p-3 bg-purple-100 rounded-xl">
                <ShieldCheck className="text-purple-600" size={28} />
              </div>

              <div>

                <h2 className="text-lg font-semibold text-gray-900">
                  Medical RAG System
                </h2>

                <p className="text-sm text-gray-500">
                  Global administrator configuration
                </p>

              </div>

            </div>


            {/* STATUS */}

            <div className={`px-4 py-2 rounded-full text-sm font-semibold ${
              enabled
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}>

              <div className="flex items-center gap-2">

                <span className={`w-2 h-2 rounded-full ${
                  enabled ? "bg-green-600" : "bg-red-600"
                }`} />

                {enabled ? "RAG ENABLED" : "RAG DISABLED"}

              </div>

            </div>

          </div>


          <div className="border-t border-gray-100 my-6" />


          {/* DESCRIPTION */}

          <div className="space-y-3">

            <h3 className="font-semibold text-gray-800">
              RAG Configuration
            </h3>

            <p className="text-sm text-gray-500 leading-6">

              When enabled, your Medical AI chatbot can retrieve
              relevant information from uploaded medical PDFs
              using FAISS and generate responses using Gemini.

              When disabled, medical document retrieval is blocked.
              Basic Gemini chat remains available.

            </p>

          </div>


          {/* STATUS INFORMATION */}

          <div className={`mt-6 p-5 rounded-xl border ${
            enabled
              ? "bg-green-50 border-green-200"
              : "bg-red-50 border-red-200"
          }`}>

            <div className="flex gap-3">

              {enabled ? (
                <CheckCircle2 className="text-green-600 shrink-0" />
              ) : (
                <AlertCircle className="text-red-600 shrink-0" />
              )}

              <div>

                <h3 className="font-semibold text-gray-800">

                  {enabled
                    ? "Medical RAG is currently active"
                    : "Medical RAG is currently inactive"}

                </h3>

                <p className="text-sm text-gray-600 mt-1">

                  {enabled
                    ? "Medical document retrieval is available to users."
                    : "Users cannot access medical document retrieval until you enable it."}

                </p>

              </div>

            </div>

          </div>


          {/* SUCCESS MESSAGE */}

          {message && (

            <div className="mt-5 p-3 rounded-lg bg-green-50 text-green-700 text-sm">

              {message}

            </div>

          )}


          {/* ERROR MESSAGE */}

          {error && (

            <div className="mt-5 p-3 rounded-lg bg-red-50 text-red-700 text-sm">

              {error}

            </div>

          )}


          {/* ACTION BUTTONS */}

          <div className="flex items-center justify-between flex-wrap gap-4 mt-8">

            <button
              onClick={fetchRagStatus}
              disabled={updating}
              className="flex items-center gap-2 px-4 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >

              <RefreshCw size={17} />

              Refresh Status

            </button>


            <button
              onClick={toggleRag}
              disabled={updating}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg text-white font-semibold transition disabled:opacity-50 ${
                enabled
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >

              {updating ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Power size={18} />
              )}

              {updating
                ? "Updating..."
                : enabled
                  ? "Disable Medical RAG"
                  : "Enable Medical RAG"}

            </button>

          </div>

        </div>


        {/* ADDITIONAL INFORMATION */}

        <div className="mt-6 bg-white border border-gray-200 rounded-xl p-5">

          <h3 className="font-semibold text-gray-800 mb-3">
            System Information
          </h3>

          <div className="space-y-3 text-sm">

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">AI Model</span>
              <span className="font-medium">Gemini</span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Vector Database</span>
              <span className="font-medium">FAISS</span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Configuration Storage</span>
              <span className="font-medium">MongoDB</span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Access Control</span>
              <span className="font-medium">Admin Only</span>
            </div>

          </div>

        </div>

      </div>

    </div>

  );
};

export default RagAdminPage;
