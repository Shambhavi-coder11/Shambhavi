const { getDb } = require("../database/db");
const { validateAndNormalizeUrl } = require("../services/urlAnalyzer");

const ALLOWED_REASONS = new Set([
  "Fake login page",
  "Suspicious email or SMS link",
  "Impersonation of a trusted brand",
  "Suspicious payment request",
  "Other",
]);

const ALLOWED_STATUSES = new Set([
  "Pending Review",
  "Under Review",
  "Verified Phishing",
  "Dismissed",
]);

const MAX_DESCRIPTION_LENGTH = 1000;

function mapReportRow(row) {
  return {
    id: row.id,
    url: row.url,
    normalizedUrl: row.normalized_url,
    reason: row.reason,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * POST /api/reports
 * Validates fields, prevents duplicate normalized URLs, and saves with status 'Pending Review'.
 */
function createReport(req, res, next) {
  try {
    const { url, reason, description = "" } = req.body || {};

    const { enteredUrl, normalizedUrl } = validateAndNormalizeUrl(url);

    if (typeof reason !== "string" || !ALLOWED_REASONS.has(reason.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid reporting reason.",
      });
    }

    if (typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Description must be text.",
      });
    }

    const trimmedDescription = description.trim();
    if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters.`,
      });
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM reports WHERE normalized_url = ?")
      .get(normalizedUrl);

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A report for this URL has already been submitted and is in the review queue.",
      });
    }

    const now = new Date().toISOString();
    const info = db
      .prepare(`
        INSERT INTO reports (url, normalized_url, reason, description, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'Pending Review', ?, ?)
      `)
      .run(enteredUrl, normalizedUrl, reason.trim(), trimmedDescription, now, now);

    const saved = db.prepare("SELECT * FROM reports WHERE id = ?").get(info.lastInsertRowid);

    return res.status(201).json({
      success: true,
      message:
        "Phishing report submitted with status 'Pending Review'. Reported URLs are not automatically verified or visited.",
      report: mapReportRow(saved),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/reports
 * Returns submitted reports for the local development management view.
 */
function getReports(_req, res, next) {
  try {
    const db = getDb();
    const rows = db.prepare("SELECT * FROM reports ORDER BY id DESC LIMIT 200").all();
    const reports = rows.map(mapReportRow);

    res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/reports/:id/status
 * Updates report status for local review management.
 */
function updateReportStatus(req, res, next) {
  try {
    if (!/^\d+$/.test(String(req.params.id))) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }
    const id = Number(req.params.id);
    const { status } = req.body || {};

    if (typeof status !== "string" || !ALLOWED_STATUSES.has(status.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid report status.",
      });
    }

    const db = getDb();
    const now = new Date().toISOString();
    const result = db
      .prepare("UPDATE reports SET status = ?, updated_at = ? WHERE id = ?")
      .run(status.trim(), now, id);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    const updated = db.prepare("SELECT * FROM reports WHERE id = ?").get(id);
    return res.status(200).json({
      success: true,
      message: "Report status updated.",
      report: mapReportRow(updated),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  ALLOWED_REASONS,
  ALLOWED_STATUSES,
  createReport,
  getReports,
  updateReportStatus,
};
