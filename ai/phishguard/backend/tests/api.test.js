const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

// Use an isolated in-memory SQLite database for automated tests
process.env.NODE_ENV = "test";
process.env.DB_PATH = ":memory:";

const app = require("../server");
const { closeDb } = require("../database/db");

let safeScanId;
let highRiskScanId;
let reportId;

test.after(() => {
  closeDb();
});

test("GET /api/health and initial zeroed GET /api/stats", async () => {
  const health = await request(app).get("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.body.database, "sqlite");

  const stats = await request(app).get("/api/stats");
  assert.equal(stats.status, 200);
  assert.deepEqual(stats.body.stats, {
    totalScans: 0,
    likelySafe: 0,
    suspicious: 0,
    highRisk: 0,
    totalReports: 0,
  });
  assert.equal(stats.body.latestSafeScan, null);
});

test("POST /api/scan validates input and saves results to SQLite", async () => {
  const badRes = await request(app).post("/api/scan").send({ url: "javascript:alert(1)" });
  assert.equal(badRes.status, 400);

  const missingScheme = await request(app).post("/api/scan").send({ url: "example.com" });
  assert.equal(missingScheme.status, 400);

  const safeRes = await request(app)
    .post("/api/scan")
    .send({ url: "https://www.wikipedia.org/wiki/Phishing" });
  assert.equal(safeRes.status, 201);
  assert.equal(safeRes.body.scan.classification, "Likely Safe");
  assert.equal(safeRes.body.scan.riskLevel, "Low");
  assert.ok(safeRes.body.scan.detectionMethod.includes("Rule-Based"));
  safeScanId = safeRes.body.scan.id;

  const highRiskRes = await request(app)
    .post("/api/scan")
    .send({ url: "http://192.168.1.50/login/verify/banking?otp=1" });
  assert.equal(highRiskRes.status, 201);
  assert.equal(highRiskRes.body.scan.classification, "High Risk");
  assert.equal(highRiskRes.body.scan.riskLevel, "High");
  highRiskScanId = highRiskRes.body.scan.id;
});

test("GET /api/history, GET /api/history/:id, filtering, and DELETE /api/history/:id", async () => {
  const all = await request(app).get("/api/history");
  assert.equal(all.status, 200);
  assert.equal(all.body.count, 2);

  const filtered = await request(app).get(
    "/api/history?classification=High%20Risk&search=192.168"
  );
  assert.equal(filtered.status, 200);
  assert.equal(filtered.body.count, 1);
  assert.equal(filtered.body.scans[0].id, highRiskScanId);

  const single = await request(app).get(`/api/history/${safeScanId}`);
  assert.equal(single.status, 200);
  assert.equal(single.body.scan.url, "https://www.wikipedia.org/wiki/Phishing");

  const invalidId = await request(app).get("/api/history/abc");
  assert.equal(invalidId.status, 400);

  const notFound = await request(app).get("/api/history/999999");
  assert.equal(notFound.status, 404);

  const deleted = await request(app).delete(`/api/history/${highRiskScanId}`);
  assert.equal(deleted.status, 200);

  const afterDelete = await request(app).get(`/api/history/${highRiskScanId}`);
  assert.equal(afterDelete.status, 404);
});

test("POST /api/reports, duplicate prevention, GET /api/reports, and PATCH /api/reports/:id/status", async () => {
  const invalidReason = await request(app).post("/api/reports").send({
    url: "https://fake-login-portal.tk",
    reason: "Invalid reason",
  });
  assert.equal(invalidReason.status, 400);

  const created = await request(app).post("/api/reports").send({
    url: "https://fake-login-portal.tk/signin",
    reason: "Fake login page",
    description: "Received via SMS claiming account suspension.",
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.report.status, "Pending Review");
  reportId = created.body.report.id;

  const duplicate = await request(app).post("/api/reports").send({
    url: "https://fake-login-portal.tk/signin",
    reason: "Fake login page",
  });
  assert.equal(duplicate.status, 409);

  const list = await request(app).get("/api/reports");
  assert.equal(list.status, 200);
  assert.equal(list.body.count, 1);

  const badStatus = await request(app)
    .patch(`/api/reports/${reportId}/status`)
    .send({ status: "Auto Verified" });
  assert.equal(badStatus.status, 400);

  const updated = await request(app)
    .patch(`/api/reports/${reportId}/status`)
    .send({ status: "Under Review" });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.report.status, "Under Review");

  const stats = await request(app).get("/api/stats");
  assert.equal(stats.status, 200);
  assert.deepEqual(stats.body.stats, {
    totalScans: 1,
    likelySafe: 1,
    suspicious: 0,
    highRisk: 0,
    totalReports: 1,
  });
  assert.equal(stats.body.latestSafeScan.id, safeScanId);
});

test("Serves static frontend pages directly from Express", async () => {
  const home = await request(app).get("/");
  assert.equal(home.status, 200);
  assert.ok(home.text.includes("PhishGuard"));
});
