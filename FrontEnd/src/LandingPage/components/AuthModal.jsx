import { useEffect, useState } from "react";
import { X, Activity } from "lucide-react";
export default function AuthModal({
  open,
  mode = "register",
  defaultRole = "patient",
  onClose,
  onModeChange,
}) {
  const [role, setRole] = useState(defaultRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    setRole(defaultRole);
    setMessage("");
  }, [defaultRole, open, mode]);
  useEffect(() => {
    if (!open) return;
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);
  if (!open) return null;
  const isRegister = mode === "register";
  function submit(e) {
    e.preventDefault();
    setMessage(
      "Demo form submitted. Connect your authentication API to enable real accounts.",
    );
  }
  return (
    <div
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 grid place-items-center bg-[#102c2a]/60 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e3f4ed] text-[#087d76]">
              <Activity />
            </span>
            <h2
              id="auth-title"
              className="font-display mt-4 text-3xl text-[#173b38]"
            >
              {isRegister ? "Create your account" : "Welcome back"}
            </h2>
            <p className="mt-1 text-sm text-[#829694]">
              {isRegister
                ? "Start your connected care journey."
                : "Sign in to continue to MedPulse."}
            </p>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="rounded-xl p-2 text-[#718581] hover:bg-[#f0f6f3]"
          >
            <X />
          </button>
        </div>
        <div className="mt-6 grid grid-cols-2 rounded-xl bg-[#f0f6f3] p-1">
          <button
            onClick={() => onModeChange("register")}
            className={`rounded-lg py-2.5 text-sm font-bold ${
              isRegister
                ? "bg-white text-[#087d76] shadow-sm"
                : "text-[#829694]"
            }`}
          >
            Register
          </button>
          <button
            onClick={() => onModeChange("login")}
            className={`rounded-lg py-2.5 text-sm font-bold ${
              !isRegister
                ? "bg-white text-[#087d76] shadow-sm"
                : "text-[#829694]"
            }`}
          >
            Login
          </button>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {isRegister && (
            <div>
              <label className="mb-2 block text-sm font-bold text-[#31514e]">
                Account type
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border-[#dce9e5] bg-white px-4 py-3 text-sm focus:border-[#087d76] focus:ring-[#087d76]"
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="pharmacy">Pharmacy</option>
              </select>
            </div>
          )}
          <div>
            <label className="mb-2 block text-sm font-bold text-[#31514e]">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border-[#dce9e5] px-4 py-3 text-sm focus:border-[#087d76] focus:ring-[#087d76]"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-bold text-[#31514e]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border-[#dce9e5] px-4 py-3 text-sm focus:border-[#087d76] focus:ring-[#087d76]"
            />
          </div>
          {message && (
            <p
              role="status"
              className="rounded-xl bg-[#e5f5ed] p-3 text-sm leading-5 text-[#26785a]"
            >
              {message}
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-full bg-[#087d76] py-3.5 text-sm font-extrabold text-white transition hover:bg-[#066c66]"
          >
            {isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="mt-4 text-center text-[11px] leading-5 text-[#91a5a0]">
          Demo UI only. Authentication, validation, and secure session handling
          are not connected.
        </p>
      </div>
    </div>
  );
}
