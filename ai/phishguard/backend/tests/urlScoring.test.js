const test = require("node:test");
const assert = require("node:assert/strict");
const { analyzeUrl, MAX_URL_LENGTH } = require("../services/urlAnalyzer");
const {
  DETECTION_METHOD,
  ASSESSMENT_DISCLAIMER,
  calculateRiskAssessment,
  classifyScore,
  getRiskLevel,
} = require("../services/riskScoring");

test("rejects empty, oversized, malformed, and unsafe scheme URLs", () => {
  assert.throws(() => analyzeUrl(""), /Please enter a URL/);
  assert.throws(() => analyzeUrl("   "), /Please enter a URL/);
  assert.throws(() => analyzeUrl("not a url"), /cannot contain spaces/);
  assert.throws(() => analyzeUrl("example.com"), /Unsupported or missing URL scheme/);
  assert.throws(() => analyzeUrl("javascript:alert(1)"), /Unsupported or missing URL scheme/);
  assert.throws(() => analyzeUrl("data:text/html,<script>"), /Unsupported or missing URL scheme/);
  assert.throws(() => analyzeUrl("file:///etc/passwd"), /Unsupported or missing URL scheme/);
  assert.throws(() => analyzeUrl("ftp://files.example.com"), /Unsupported or missing URL scheme/);
  assert.throws(() => analyzeUrl("https://localhostonly"), /valid domain name/);

  const hugeUrl = `https://example.com/${"a".repeat(MAX_URL_LENGTH)}`;
  assert.throws(() => analyzeUrl(hugeUrl), /maximum allowed length/);
});

test("classifies clean HTTPS URL as Likely Safe (Low) deterministically", () => {
  const analysis = analyzeUrl("https://www.wikipedia.org/wiki/Phishing");
  const first = calculateRiskAssessment(analysis);
  const second = calculateRiskAssessment(analysis);

  assert.equal(first.riskScore, second.riskScore);
  assert.equal(first.classification, "Likely Safe");
  assert.equal(first.riskLevel, "Low");
  assert.equal(first.detectionMethod, DETECTION_METHOD);
  assert.equal(first.disclaimer, ASSESSMENT_DISCLAIMER);
  assert.ok(first.riskScore < 30);
  assert.ok(first.reasons.some((r) => r.includes("HTTPS")));
});

test("does NOT treat HTTPS alone as proof of safety when phishing patterns exist", () => {
  const trickyUrl =
    "https://secure-login-verify-account-paypa1.0001.xyz/update/banking/password/confirm?session=1234567890abcdef";
  const analysis = analyzeUrl(trickyUrl);
  const result = calculateRiskAssessment(analysis);

  assert.equal(analysis.usesHttps, true);
  assert.equal(result.classification, "High Risk");
  assert.equal(result.riskLevel, "High");
  assert.ok(result.riskScore >= 60 && result.riskScore <= 100);
});

test("does NOT mark a standalone URL shortener or unusual TLD as High Risk without context", () => {
  const shortAnalysis = analyzeUrl("https://bit.ly/3xSampleLink");
  const shortResult = calculateRiskAssessment(shortAnalysis);
  assert.equal(shortAnalysis.isShortener, true);
  assert.ok(shortResult.riskScore < 30);
  assert.equal(shortResult.classification, "Likely Safe");
  assert.ok(shortResult.reasons.some((r) => r.includes("requires context")));

  const tldAnalysis = analyzeUrl("https://myportfolio.xyz");
  const tldResult = calculateRiskAssessment(tldAnalysis);
  assert.equal(tldAnalysis.hasRiskyTld, true);
  assert.ok(tldResult.riskScore < 30);
  assert.equal(tldResult.classification, "Likely Safe");
});

test("flags IP host, private network host, @ masking, and feature combinations accurately", () => {
  const ipAnalysis = analyzeUrl("http://192.168.1.55/login/verify");
  const ipResult = calculateRiskAssessment(ipAnalysis);
  assert.equal(ipAnalysis.hasIpAddress, true);
  assert.equal(ipAnalysis.isPrivateHost, true);
  assert.equal(ipResult.classification, "High Risk");

  const atAnalysis = analyzeUrl("https://google.com@evil-login-check.tk/account");
  const atResult = calculateRiskAssessment(atAnalysis);
  assert.equal(atAnalysis.hasAtSymbol, true);
  assert.equal(atResult.classification, "High Risk");
});

test("caps heuristic score at 100 and maps thresholds consistently", () => {
  const extremeUrl =
    "http://user@secure-login-verify-account-update-banking-paypa1.sub1.sub2.sub3.xn--paypa1-test-1234.tk//redirect/%20%20%20/password/otp/confirm/very/long/path/to/push/length/over/hundred/characters";
  const analysis = analyzeUrl(extremeUrl);
  const result = calculateRiskAssessment(analysis);

  assert.equal(result.riskScore, 100);
  assert.equal(classifyScore(100), "High Risk");
  assert.equal(getRiskLevel("High Risk"), "High");
  assert.equal(classifyScore(30), "Suspicious");
  assert.equal(getRiskLevel("Suspicious"), "Medium");
  assert.equal(classifyScore(29), "Likely Safe");
  assert.equal(getRiskLevel("Likely Safe"), "Low");
});
