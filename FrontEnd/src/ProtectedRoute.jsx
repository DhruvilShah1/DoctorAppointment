import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import BASE_URL from "./LoginRegister/config/api.js";

const ProtectedRoute = () => {
  const {
    user,
    setUser,
    accessToken,
    setAccessToken,
  } = useAuth();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const refreshLogin = async () => {
      try {
        if (user && accessToken) {
          setLoading(false);
          return;
        }

        const res = await fetch(
          `${BASE_URL}/api/refresh-token`,
          {
            method: "POST",
            credentials: "include",
          }
        );

        if (!res.ok) {
          console.log("Refresh token failed");
          setLoading(false);
          return;
        }

        const data = await res.json();

        if (data.ok && data.newAccessToken) {
          setAccessToken(data.newAccessToken);

          const encodedPayload = data.newAccessToken
            .split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");
          const payload = JSON.parse(
            atob(encodedPayload.padEnd(Math.ceil(encodedPayload.length / 4) * 4, "="))
          );

          setUser({
            id: payload.id,
            name: payload.name,
            email: payload.email,
            role: payload.role,
          });
        }
      } catch (err) {
        console.log("Protected route auth error:", err);
      } finally {
        setLoading(false);
      }
    };

    refreshLogin();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;