function notFound(req, res, _next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error.";

  // Malformed JSON request body
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON payload in request body.";
  }

  // SQLite unique constraint error
  if (err.code === "ERR_SQLITE_ERROR" && String(err.message).includes("UNIQUE")) {
    statusCode = 409;
    message = "A record for this resource already exists.";
  }

  if (statusCode >= 500) {
    // Log error type/message only; never log user secrets or raw request payloads
    console.error(`[PhishGuard API Error] ${statusCode}: ${err.message}`);
    message = "An unexpected server error occurred. Please try again later.";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = { notFound, errorHandler };
