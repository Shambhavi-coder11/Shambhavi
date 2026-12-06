const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const { getDb } = require("./database/db");
const authRoutes = require("./routes/authRoutes");
const scanRoutes = require("./routes/scanRoutes");
const historyRoutes = require("./routes/historyRoutes");
const reportRoutes = require("./routes/reportRoutes");
const chatRoutes = require("./routes/chatRoutes");
const { createRateLimiter } = require("./middleware/rateLimiter");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// Secure HTTP headers (allowing Google Fonts cleanly)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'", "http://localhost:5000", "http://127.0.0.1:5000"],
      },
    },
  })
);

const allowedOrigins = (
  process.env.CLIENT_ORIGIN ||
  "http://localhost:5000,http://127.0.0.1:5000,http://localhost:5500,http://127.0.0.1:5500"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const requestHost = req.get("host");
  return cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      try {
        const originUrl = new URL(origin);
        if (
          originUrl.host === requestHost ||
          originUrl.hostname === "phishinguard.in" ||
          originUrl.hostname === "www.phishinguard.in" ||
          originUrl.hostname.endsWith(".vercel.app")
        ) {
          return callback(null, true);
        }
      } catch {
        // Invalid Origin header
      }
      const err = new Error("CORS policy blocked this origin.");
      err.statusCode = 403;
      return callback(err);
    },
  })(req, res, next);
});

app.use(express.json({ limit: "32kb" }));

// Safe request logging (method, path, status, duration — never logs request bodies or secrets)
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on("finish", () => {
    if (process.env.NODE_ENV !== "test") {
      const elapsed = Date.now() - startedAt;
      console.log(`[PhishGuard] ${req.method} ${req.path} -> ${res.statusCode} (${elapsed}ms)`);
    }
  });
  next();
});

// Rate limiter on API routes
app.use("/api", createRateLimiter());

// Health check
app.get("/api/health", (_req, res) => {
  getDb();
  res.status(200).json({
    success: true,
    service: "PhishGuard API",
    version: "1.0.0",
    database: "sqlite",
    detectionMode: "rule-based",
  });
});

// Core REST API endpoints
app.use("/api/auth", authRoutes);
app.use("/api", scanRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/chat", chatRoutes);

// Serve static frontend pages directly so one command runs the full app
const fs = require("fs");
const frontendDir = path.resolve(__dirname, "..", "frontend");
app.use(express.static(frontendDir));

// Optional local mounts so Shambhavi's portfolio & CV work seamlessly alongside PhishGuard
const portfolioDir = path.resolve(__dirname, "..", "..", "..", "portfolio");
const resumeOutputDir = path.resolve(__dirname, "..", "..", "..", "resume", "output");
if (fs.existsSync(portfolioDir)) {
  app.use("/portfolio", express.static(portfolioDir));
}
if (fs.existsSync(resumeOutputDir)) {
  app.use("/resume/output", express.static(resumeOutputDir));
}

app.use("/api", notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

if (require.main === module) {
  getDb();
  app.listen(PORT, () => {
    console.log(`PhishGuard running at http://localhost:${PORT}`);
  });
}

module.exports = app;
