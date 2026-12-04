const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

let dbInstance = null;

function resolveDbPath() {
  const configured = process.env.DB_PATH || "./database/phishguard.sqlite";
  if (configured === ":memory:") return ":memory:";
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(__dirname, "..", configured);
}

/**
 * Initialize and return the singleton SQLite database connection.
 * Uses Node.js built-in `node:sqlite` with parameterized queries everywhere.
 */
function getDb() {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = resolveDbPath();
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  dbInstance = new DatabaseSync(dbPath);
  dbInstance.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS scans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL,
      normalized_url TEXT NOT NULL,
      classification TEXT NOT NULL,
      risk_score INTEGER NOT NULL,
      risk_level TEXT NOT NULL,
      triggered_rules TEXT NOT NULL,
      all_rules TEXT NOT NULL,
      reasons TEXT NOT NULL,
      recommendations TEXT NOT NULL,
      feature_vector TEXT NOT NULL,
      detection_method TEXT NOT NULL,
      disclaimer TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_scans_created_at ON scans(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_scans_classification ON scans(classification);

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL,
      normalized_url TEXT NOT NULL UNIQUE,
      reason TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending Review',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
  `);

  return dbInstance;
}

function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

module.exports = {
  getDb,
  closeDb,
};
