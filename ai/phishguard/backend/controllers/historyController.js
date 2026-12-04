const { getDb } = require("../database/db");
const { mapScanRow } = require("./scanController");

const ALLOWED_CLASSIFICATIONS = new Set(["Likely Safe", "Suspicious", "High Risk"]);

function parsePositiveId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const num = Number(rawId);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

/**
 * GET /api/history
 * Supports optional ?search=...&classification=...
 */
function getHistory(req, res, next) {
  try {
    const db = getDb();
    const { search = "", classification = "" } = req.query;

    const conditions = [];
    const params = [];

    if (classification && ALLOWED_CLASSIFICATIONS.has(classification)) {
      conditions.push("classification = ?");
      params.push(classification);
    }

    const trimmedSearch = String(search).trim().slice(0, 200);
    if (trimmedSearch) {
      conditions.push("(url LIKE ? ESCAPE '\\' OR normalized_url LIKE ? ESCAPE '\\')");
      const escaped = trimmedSearch.replace(/[\\%_]/g, "\\$&");
      const pattern = `%${escaped}%`;
      params.push(pattern, pattern);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = db
      .prepare(`SELECT * FROM scans ${whereClause} ORDER BY id DESC LIMIT 200`)
      .all(...params);

    const scans = rows.map(mapScanRow);

    res.status(200).json({
      success: true,
      count: scans.length,
      scans,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/history/:id
 * Retrieve a single scan record by ID.
 */
function getScanById(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid scan ID.",
      });
    }

    const db = getDb();
    const row = db.prepare("SELECT * FROM scans WHERE id = ?").get(id);

    if (!row) {
      return res.status(404).json({
        success: false,
        message: "Scan record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      scan: mapScanRow(row),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/history/:id
 * Delete a single scan record by ID.
 */
function deleteScan(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid scan ID.",
      });
    }

    const db = getDb();
    const result = db.prepare("DELETE FROM scans WHERE id = ?").run(id);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "Scan record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Scan record deleted successfully.",
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getHistory,
  getScanById,
  deleteScan,
};
