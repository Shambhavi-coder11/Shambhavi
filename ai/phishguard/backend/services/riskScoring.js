/**
 * Configurable Heuristic Risk Scoring Engine (v1 - Deterministic Rule-Based)
 *
 * Classification & Risk Levels:
 * - 0–29:   Likely Safe  (Risk Level: Low)
 * - 30–59:  Suspicious   (Risk Level: Medium)
 * - 60–100: High Risk    (Risk Level: High)
 *
 * Design principles:
 * - Fully configurable weights and thresholds.
 * - Never treats HTTPS, a URL shortener, or an unusual TLD alone as conclusive proof.
 * - Flags suspicious combinations of indicators cleanly.
 */

const DETECTION_METHOD = "Rule-Based Heuristic Engine v1 (Non-ML)";
const ASSESSMENT_DISCLAIMER =
  "This result is an automated risk assessment, not a guarantee of safety.";

const RULES_CONFIG = {
  thresholds: {
    suspiciousMin: 30,
    highRiskMin: 60,
    longUrlChars: 100,
    moderateUrlChars: 75,
    highSubdomains: 3,
    moderateSubdomains: 2,
    highHyphens: 3,
    moderateHyphens: 2,
    minPercentEncodings: 3,
  },
  weights: {
    urlLengthLong: 15,
    urlLengthModerate: 8,
    ipAddressHost: 25,
    privateNetworkHost: 10,
    subdomainsHigh: 15,
    subdomainsModerate: 8,
    atSymbol: 22,
    obfuscatedSymbols: 8,
    urlShortener: 20,
    suspiciousWordsInHost: 15,
    suspiciousWordsInPathMulti: 12,
    suspiciousWordsInPathSingle: 6,
    punycodeDomain: 15,
    lookalikeBrand: 18,
    riskyTld: 12,
    excessiveDigits: 8,
    noHttps: 12,
    hyphensHigh: 12,
    hyphensModerate: 6,
    featureCombination: 12,
  },
};

function classifyScore(score) {
  if (score >= RULES_CONFIG.thresholds.highRiskMin) return "High Risk";
  if (score >= RULES_CONFIG.thresholds.suspiciousMin) return "Suspicious";
  return "Likely Safe";
}

function getRiskLevel(classification) {
  if (classification === "High Risk") return "High";
  if (classification === "Suspicious") return "Medium";
  return "Low";
}

function buildRecommendations(classification, analysis) {
  const recommendations = [];

  if (classification === "High Risk") {
    recommendations.push(
      "Do NOT enter passwords, OTPs, bank details, or personal information on this page."
    );
    recommendations.push(
      "Open a new tab and navigate manually to the official website via a trusted bookmark."
    );
  } else if (classification === "Suspicious") {
    recommendations.push(
      "Proceed with caution and inspect the exact root domain before entering any information."
    );
    recommendations.push(
      "Verify the message independently if this link arrived via an unexpected email, SMS, or QR code."
    );
  } else {
    recommendations.push(
      "No strong heuristic warnings were triggered in the URL string, though you should still check page context before signing in."
    );
  }

  if (!analysis.usesHttps) {
    recommendations.push("This URL uses unencrypted HTTP — avoid transmitting sensitive credentials.");
  }
  if (analysis.isShortener) {
    recommendations.push(
      "Shortened URLs hide the final destination; confirm who sent the link before opening it."
    );
  }
  if (analysis.hasAtSymbol) {
    recommendations.push(
      "Links containing '@' can hide the actual destination host after the '@' symbol."
    );
  }

  recommendations.push(
    "If you received this link in a suspicious message, submit it on the Report Phishing page."
  );
  return recommendations;
}

/**
 * Evaluate extracted URL features into a transparent 0-100 heuristic risk assessment.
 * @param {ReturnType<import('./urlAnalyzer').analyzeUrl>} analysis
 */
function calculateRiskAssessment(analysis) {
  const { thresholds, weights } = RULES_CONFIG;
  const allRules = [];
  const reasons = [];

  const addRule = (key, label, triggered, scoreContribution, detail, reasonText = null) => {
    allRules.push({ key, label, triggered, scoreContribution, detail });
    if (triggered && reasonText) {
      reasons.push(reasonText);
    }
  };

  // 1. URL Length
  if (analysis.urlLength >= thresholds.longUrlChars) {
    addRule(
      "urlLength",
      "URL Length",
      true,
      weights.urlLengthLong,
      `URL length is ${analysis.urlLength} characters (>= ${thresholds.longUrlChars}), which can obscure deceptive paths.`,
      `Unusually long URL (${analysis.urlLength} characters).`
    );
  } else if (analysis.urlLength >= thresholds.moderateUrlChars) {
    addRule(
      "urlLength",
      "URL Length",
      true,
      weights.urlLengthModerate,
      `URL length is ${analysis.urlLength} characters (${thresholds.moderateUrlChars}–${thresholds.longUrlChars - 1}).`,
      `Moderately long URL (${analysis.urlLength} characters).`
    );
  } else {
    addRule(
      "urlLength",
      "URL Length",
      false,
      0,
      `Normal URL length (${analysis.urlLength} characters).`
    );
  }

  // 2. IP Address Hostname & Private Host
  if (analysis.hasIpAddress) {
    const ipScore =
      weights.ipAddressHost + (analysis.isPrivateHost ? weights.privateNetworkHost : 0);
    const privateNote = analysis.isPrivateHost
      ? " and targets an internal/private IP range"
      : "";
    addRule(
      "ipAddress",
      "IP Address Hostname",
      true,
      ipScore,
      `Hostname uses a raw IP address (${analysis.hostname})${privateNote} instead of a registered domain.`,
      `Uses a raw IP address (${analysis.hostname})${privateNote} instead of a domain name.`
    );
  } else {
    addRule(
      "ipAddress",
      "IP Address Hostname",
      false,
      0,
      "Uses a domain name rather than a raw IP address."
    );
  }

  // 3. Subdomain Depth
  if (analysis.subdomainCount >= thresholds.highSubdomains) {
    addRule(
      "subdomains",
      "Subdomain Depth",
      true,
      weights.subdomainsHigh,
      `Contains ${analysis.subdomainCount} subdomains, which is often used to mimic trusted brands.`,
      `Excessive subdomains detected (${analysis.subdomainCount}).`
    );
  } else if (analysis.subdomainCount >= thresholds.moderateSubdomains) {
    addRule(
      "subdomains",
      "Subdomain Depth",
      true,
      weights.subdomainsModerate,
      `Contains ${analysis.subdomainCount} subdomains in the hostname.`,
      `Multiple subdomains detected (${analysis.subdomainCount}).`
    );
  } else {
    addRule(
      "subdomains",
      "Subdomain Depth",
      false,
      0,
      `Normal subdomain count (${analysis.subdomainCount}).`
    );
  }

  // 4. Suspicious '@' & Obfuscation Symbols
  let symbolScore = 0;
  const symbolNotes = [];
  if (analysis.hasAtSymbol) {
    symbolScore += weights.atSymbol;
    symbolNotes.push("contains '@' symbol (masks real destination host)");
  }
  if (
    analysis.percentEncodedCount >= thresholds.minPercentEncodings ||
    analysis.hasDoubleSlashRedirect
  ) {
    symbolScore += weights.obfuscatedSymbols;
    if (analysis.percentEncodedCount >= thresholds.minPercentEncodings) {
      symbolNotes.push(`${analysis.percentEncodedCount} percent-encoded sequences`);
    }
    if (analysis.hasDoubleSlashRedirect) {
      symbolNotes.push("'//' redirect pattern in URL path/query");
    }
  }
  addRule(
    "suspiciousSymbols",
    "Suspicious Symbols & Obfuscation",
    symbolScore > 0,
    symbolScore,
    symbolScore > 0
      ? `Detected ${symbolNotes.join(" and ")}.`
      : "No '@' masking or suspicious symbol obfuscation detected.",
    symbolScore > 0 ? `Suspicious URL symbols detected: ${symbolNotes.join(", ")}.` : null
  );

  // 5. Known URL Shorteners (context-aware: does not mark malicious alone)
  addRule(
    "urlShortener",
    "URL Shortener Service",
    analysis.isShortener,
    analysis.isShortener ? weights.urlShortener : 0,
    analysis.isShortener
      ? `Domain (${analysis.hostname}) is a known URL shortener. Shorteners are used legitimately too, so context is required.`
      : "Not on the known URL shortener list.",
    analysis.isShortener
      ? `Uses a URL shortener (${analysis.hostname}) that hides the final destination (requires context).`
      : null
  );

  // 6. Sensitive / Lure Keywords
  let keywordScore = 0;
  if (analysis.hostSuspiciousWords.length > 0) {
    keywordScore += weights.suspiciousWordsInHost;
  }
  if (analysis.pathSuspiciousWords.length >= 2) {
    keywordScore += weights.suspiciousWordsInPathMulti;
  } else if (analysis.pathSuspiciousWords.length === 1) {
    keywordScore += weights.suspiciousWordsInPathSingle;
  }
  addRule(
    "suspiciousWords",
    "Credential-Lure Keywords",
    keywordScore > 0,
    keywordScore,
    keywordScore > 0
      ? `Found sensitive keywords in URL: ${analysis.allSuspiciousWords.join(", ")}.`
      : "No common credential-lure keywords detected.",
    keywordScore > 0
      ? `Contains sensitive keywords (${analysis.allSuspiciousWords.join(", ")}).`
      : null
  );

  // 7. Lookalike / Unusual Domain Patterns (requires context)
  let domainScore = 0;
  const domainNotes = [];
  if (analysis.hasPunycode) {
    domainScore += weights.punycodeDomain;
    domainNotes.push("punycode ('xn--') homograph indicator");
  }
  if (analysis.matchedLookalike) {
    domainScore += weights.lookalikeBrand;
    domainNotes.push("possible brand-impersonation spelling");
  }
  if (analysis.hasRiskyTld) {
    domainScore += weights.riskyTld;
    domainNotes.push(`unusual/commonly abused TLD (.${analysis.tld})`);
  }
  if (analysis.hasExcessiveDigitsInHost) {
    domainScore += weights.excessiveDigits;
    domainNotes.push(`${analysis.digitCountInHost} digits in hostname`);
  }
  addRule(
    "unusualDomain",
    "Lookalike & Unusual Domain Structure",
    domainScore > 0,
    domainScore,
    domainScore > 0
      ? `Unusual domain characteristics (${domainNotes.join(", ")}); evaluate alongside context.`
      : "No punycode, lookalike brand spelling, or risky domain pattern detected.",
    domainScore > 0 ? `Unusual domain pattern: ${domainNotes.join(", ")}.` : null
  );

  // 8. Hyphenation in Hostname
  if (analysis.hyphenCountInHost >= thresholds.highHyphens) {
    addRule(
      "hyphens",
      "Hostname Hyphens",
      true,
      weights.hyphensHigh,
      `Hostname contains ${analysis.hyphenCountInHost} hyphens, often seen in spoofed domains.`,
      `Excessive hyphens (${analysis.hyphenCountInHost}) in the hostname.`
    );
  } else if (analysis.hyphenCountInHost >= thresholds.moderateHyphens) {
    addRule(
      "hyphens",
      "Hostname Hyphens",
      true,
      weights.hyphensModerate,
      `Hostname contains ${analysis.hyphenCountInHost} hyphens.`,
      `Multiple hyphens (${analysis.hyphenCountInHost}) in the hostname.`
    );
  } else {
    addRule(
      "hyphens",
      "Hostname Hyphens",
      false,
      0,
      `Normal hyphen count (${analysis.hyphenCountInHost}) in hostname.`
    );
  }

  // 9. Transport Protocol (HTTPS is NOT proof of safety)
  addRule(
    "httpsPresence",
    "Transport Protocol (HTTP vs HTTPS)",
    !analysis.usesHttps,
    analysis.usesHttps ? 0 : weights.noHttps,
    analysis.usesHttps
      ? "Uses HTTPS encryption (note: malicious sites also obtain HTTPS certificates; HTTPS does NOT prove safety)."
      : "Uses unencrypted HTTP instead of HTTPS.",
    !analysis.usesHttps ? "Uses unencrypted HTTP rather than HTTPS." : null
  );

  // 10. Suspicious Combination of Indicators
  const highSignalCategories = [
    analysis.hasIpAddress,
    analysis.hasAtSymbol,
    analysis.matchedLookalike || analysis.hasPunycode || analysis.hasRiskyTld,
    analysis.allSuspiciousWords.length > 0,
    analysis.subdomainCount >= thresholds.moderateSubdomains ||
      analysis.hyphenCountInHost >= thresholds.moderateHyphens,
    !analysis.usesHttps,
  ].filter(Boolean).length;

  const comboTriggered =
    highSignalCategories >= 3 ||
    (analysis.allSuspiciousWords.length > 0 &&
      (analysis.hasIpAddress ||
        analysis.hasAtSymbol ||
        analysis.matchedLookalike ||
        analysis.hasRiskyTld));

  addRule(
    "featureCombination",
    "Suspicious Feature Combination",
    comboTriggered,
    comboTriggered ? weights.featureCombination : 0,
    comboTriggered
      ? "Multiple independent risk signals appear together (e.g., sensitive keywords combined with deceptive host traits)."
      : "No risky multi-signal combination triggered.",
    comboTriggered
      ? "Multiple suspicious URL indicators appear together, increasing overall risk."
      : null
  );

  const rawScore = allRules.reduce((sum, rule) => sum + rule.scoreContribution, 0);
  const riskScore = Math.min(100, rawScore);
  const classification = classifyScore(riskScore);
  const riskLevel = getRiskLevel(classification);
  const triggeredRules = allRules.filter((rule) => rule.triggered);

  if (reasons.length === 0) {
    reasons.push("No high-risk heuristic patterns were triggered in the URL string.");
  }
  if (analysis.usesHttps) {
    reasons.push(
      "Context note: HTTPS only encrypts traffic in transit and does NOT guarantee the website is legitimate."
    );
  }

  return {
    riskScore,
    classification,
    riskLevel,
    detectionMethod: DETECTION_METHOD,
    triggeredRules,
    allRules,
    reasons,
    recommendations: buildRecommendations(classification, analysis),
    disclaimer: ASSESSMENT_DISCLAIMER,
  };
}

module.exports = {
  DETECTION_METHOD,
  ASSESSMENT_DISCLAIMER,
  RULES_CONFIG,
  classifyScore,
  getRiskLevel,
  calculateRiskAssessment,
};
