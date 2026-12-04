const { getDb } = require("../database/db");
const { analyzeUrl } = require("../services/urlAnalyzer");
const { calculateRiskAssessment } = require("../services/riskScoring");

function mapScanRow(row) {
  return {
    id: row.id,
    url: row.url,
    normalizedUrl: row.normalized_url,
    classification: row.classification,
    riskScore: row.risk_score,
    riskLevel: row.risk_level,
    triggeredRules: JSON.parse(row.triggered_rules),
    allRules: JSON.parse(row.all_rules),
    reasons: JSON.parse(row.reasons),
    recommendations: JSON.parse(row.recommendations),
    featureVector: JSON.parse(row.feature_vector),
    detectionMethod: row.detection_method,
    disclaimer: row.disclaimer,
    createdAt: row.created_at,
  };
}

/**
 * POST /api/scan
 * Validates URL string, runs rule-based analysis, stores result in SQLite, and returns JSON.
 */
function scanUrl(req, res, next) {
  try {
    const { url } = req.body || {};
    const analysis = analyzeUrl(url);
    const assessment = calculateRiskAssessment(analysis);
    const createdAt = new Date().toISOString();

    const db = getDb();
    const insertStmt = db.prepare(`
      INSERT INTO scans (
        url,
        normalized_url,
        classification,
        risk_score,
        risk_level,
        triggered_rules,
        all_rules,
        reasons,
        recommendations,
        feature_vector,
        detection_method,
        disclaimer,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = insertStmt.run(
      analysis.enteredUrl,
      analysis.normalizedUrl,
      assessment.classification,
      assessment.riskScore,
      assessment.riskLevel,
      JSON.stringify(assessment.triggeredRules),
      JSON.stringify(assessment.allRules),
      JSON.stringify(assessment.reasons),
      JSON.stringify(assessment.recommendations),
      JSON.stringify(analysis.featureVector),
      assessment.detectionMethod,
      assessment.disclaimer,
      createdAt
    );

    const savedRow = db.prepare("SELECT * FROM scans WHERE id = ?").get(info.lastInsertRowid);

    res.status(201).json({
      success: true,
      scan: mapScanRow(savedRow),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/stats
 * Returns real SQLite aggregate counts and the latest Likely Safe scan (if one exists).
 */
function getStats(_req, res, next) {
  try {
    const db = getDb();

    const scanCounts = db
      .prepare(`
        SELECT
          COUNT(*) AS totalScans,
          SUM(CASE WHEN classification = 'Likely Safe' THEN 1 ELSE 0 END) AS likelySafe,
          SUM(CASE WHEN classification = 'Suspicious' THEN 1 ELSE 0 END) AS suspicious,
          SUM(CASE WHEN classification = 'High Risk' THEN 1 ELSE 0 END) AS highRisk
        FROM scans
      `)
      .get();

    const reportCounts = db
      .prepare("SELECT COUNT(*) AS totalReports FROM reports")
      .get();

    const latestSafeRow = db
      .prepare(`
        SELECT id, url, normalized_url, classification, risk_score, detection_method, created_at
        FROM scans
        WHERE classification = 'Likely Safe'
        ORDER BY id DESC
        LIMIT 1
      `)
      .get();

    res.status(200).json({
      success: true,
      stats: {
        totalScans: scanCounts.totalScans || 0,
        likelySafe: scanCounts.likelySafe || 0,
        suspicious: scanCounts.suspicious || 0,
        highRisk: scanCounts.highRisk || 0,
        totalReports: reportCounts.totalReports || 0,
      },
      latestSafeScan: latestSafeRow
        ? {
            id: latestSafeRow.id,
            url: latestSafeRow.url,
            normalizedUrl: latestSafeRow.normalized_url,
            classification: latestSafeRow.classification,
            riskScore: latestSafeRow.risk_score,
            detectionMethod: latestSafeRow.detection_method,
            createdAt: latestSafeRow.created_at,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  mapScanRow,
  scanUrl,
  getStats,
};
