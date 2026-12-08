import Users from "../Model/Users.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";
import passport from "passport";
import { googleAuthConfigured } from "../Auth/google.js";

const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET || "ACCESS_TOKEN";
const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET || "REFRESH_TOKEN";
const frontendUrl = (
  process.env.FRONTEND_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://doctor-appointment-kohl-phi.vercel.app"
    : "http://localhost:5173")
).replace(/\/+$/, "");
const secureCookies = frontendUrl.startsWith("https://");

const normalizeRole = (role) =>
  typeof role === "string" ? role.trim().toLowerCase() : "";

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: normalizeRole(user.role),
});

const setAuthCookies = (res, accessToken, refreshToken) => {
  const cookieOptions = {
    httpOnly: true,
    secure: secureCookies,
    sameSite: secureCookies ? "none" : "lax",
    path: "/",
  };

  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const createAuthTokens = (user) => {
  const payload = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: normalizeRole(user.role),
  };

  return {
    accessToken: jwt.sign(payload, accessTokenSecret, { expiresIn: "15m" }),
    refreshToken: jwt.sign(payload, refreshTokenSecret, { expiresIn: "7d" }),
  };
};

const roleHome = (role) => {
  role = normalizeRole(role);
  if (role === "admin") return "/admin/rag";
  if (role === "doctor") return "/doctor/profile";
  if (role === "shopper") return "/dashboard/pharmacy/profile";
  return "/dashboard";
};

const RegisterAndLoginController = {
  register: async (req, res) => {
    const name =
      typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password = req.body?.password;
    const role = req.body?.role;
    const checked = req.body?.checked;

    if (!name || !email || typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        error: "Name, a valid email, and a password of at least 8 characters are required.",
      });
    }

    if (!["user", "doctor", "shopper"].includes(role)) {
      return res.status(400).json({ error: "Select a valid account type." });
    }

    if (checked !== true) {
      return res.status(400).json({ error: "Accept the terms to create an account." });
    }

    try {
      const existingUser = await Users.findOne({ email });
      if (existingUser) {
        return res.status(409).json({ info: "This email is already registered." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await Users.create({
        name,
        email,
        password: hashedPassword,
        role,
        checked,
      });

      return res.status(201).json({
        message: "Registration successful. Please sign in.",
        user: publicUser(user),
      });
    } catch (error) {
      if (error?.code === 11000) {
        return res.status(409).json({ info: "This email is already registered." });
      }
      console.error("User registration failed:", error);
      return res.status(500).json({ error: "Unable to create the account right now." });
    }
  },

  login: async (req, res) => {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password = req.body?.password;

    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({ error: "Enter your email and password." });
    }

    try {
      const user = await Users.findOne({ email });
      if (!user) {
        return res.status(401).json({ info: "User not registered." });
      }

      if (!user.password) {
        return res.status(401).json({
          info: "This account uses Google sign-in. Continue with Google.",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const { accessToken, refreshToken } = createAuthTokens(user);
      setAuthCookies(res, accessToken, refreshToken);

      return res.status(200).json({
        ok: true,
        message: "Login successful.",
        accessToken,
        user: publicUser(user),
      });
    } catch (error) {
      console.error("User login failed:", error);
      return res.status(500).json({ error: "Unable to sign in right now." });
    }
  },

  googleAuth: (req, res, next) => {
    if (!googleAuthConfigured) {
      return res.status(503).json({
        error: "Google sign-in is not configured on the server.",
      });
    }

    return passport.authenticate("google", {
      scope: ["profile", "email"],
      session: false,
    })(req, res, next);
  },

  googleAuthCallback: (req, res, next) => {
    if (!googleAuthConfigured) {
      return res.redirect(`${frontendUrl}/login?authError=google_unavailable`);
    }

    return passport.authenticate(
      "google",
      { session: false },
      (error, user) => {
        if (error || !user) {
          if (error) console.error("Google sign-in failed:", error);
          return res.redirect(`${frontendUrl}/login?authError=google_failed`);
        }

        try {
          const { accessToken, refreshToken } = createAuthTokens(user);
          setAuthCookies(res, accessToken, refreshToken);
          return res.redirect(`${frontendUrl}${roleHome(user.role)}`);
        } catch (tokenError) {
          console.error("Google sign-in token creation failed:", tokenError);
          return res.redirect(`${frontendUrl}/login?authError=google_failed`);
        }
      }
    )(req, res, next);
  },

  refreshToken: (req, res) => {
    try {
      const token = req.cookies?.refreshToken;
      if (!token) {
        return res.status(401).json({ ok: false, error: "No refresh token." });
      }

      const decoded = jwt.verify(token, refreshTokenSecret);
      const newAccessToken = jwt.sign(
        {
          id: decoded.id,
          name: decoded.name,
          email: decoded.email,
          role: normalizeRole(decoded.role),
        },
        accessTokenSecret,
        { expiresIn: "15m" }
      );

      res.cookie("accessToken", newAccessToken, {
        httpOnly: true,
        secure: secureCookies,
        sameSite: secureCookies ? "none" : "lax",
        path: "/",
        maxAge: 15 * 60 * 1000,
      });

      return res.status(200).json({ ok: true, newAccessToken });
    } catch (error) {
      return res.status(403).json({ ok: false, error: "Refresh token is invalid or expired." });
    }
  },
};

export default RegisterAndLoginController;
