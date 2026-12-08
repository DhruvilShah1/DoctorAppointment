const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV
    ? "http://localhost:5000"
    : "https://doctorappointment-1-co0d.onrender.com");

export default BASE_URL;