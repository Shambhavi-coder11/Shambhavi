/**
 * Simple in-memory fixed-window rate limiter for public API endpoints.
 * Keeps beginner setup zero-dependency while protecting against request floods.
 */

function createRateLimiter({
  windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
  maxRequests = Number(process.env.RATE_LIMIT_MAX) || 120,
} = {}) {
  const hits = new Map();

  return function rateLimiter(req, res, next) {
    const now = Date.now();
    const clientIp = req.ip || req.socket?.remoteAddress || "unknown";
    const entry = hits.get(clientIp);

    if (!entry || now > entry.resetAt) {
      hits.set(clientIp, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
      res.set("Retry-After", String(Math.max(1, retryAfterSec)));
      return res.status(429).json({
        success: false,
        message: "Too many requests. Please wait a moment and try again.",
      });
    }

    return next();
  };
}

module.exports = { createRateLimiter };
