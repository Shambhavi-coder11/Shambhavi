/**
 * Pure String-Based URL Analyzer (v1 - Rule-Based Feature Extraction)
 *
 * SECURITY GUARANTEES:
 * - Never visits, fetches, resolves DNS for, or follows redirects on submitted URLs.
 * - Rejects malformed URLs, oversized inputs, and non-HTTP/HTTPS schemes.
 * - Recognizes private/loopback/link-local IP ranges safely as string features (SSRF awareness).
 * - Outputs a modular `featureVector` so Stage 4 ML can consume features cleanly.
 */

const MAX_URL_LENGTH = 2048;

const URL_SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "rb.gy",
  "cutt.ly",
  "shorturl.at",
  "tiny.cc",
  "rebrand.ly",
  "v.gd",
  "short.io",
]);

const SUSPICIOUS_KEYWORDS = [
  "login",
  "signin",
  "verify",
  "update",
  "account",
  "secure",
  "banking",
  "password",
  "confirm",
  "wallet",
  "paypal",
  "support",
  "suspended",
  "unlock",
  "kyc",
  "otp",
];

const RISKY_TLDS = new Set([
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "xyz",
  "top",
  "click",
  "zip",
  "work",
  "country",
  "stream",
  "buzz",
]);

const TWO_PART_SUFFIXES = new Set([
  "co.in",
  "org.in",
  "ac.in",
  "gov.in",
  "co.uk",
  "org.uk",
  "ac.uk",
  "com.au",
  "co.jp",
  "com.br",
]);

const BRAND_LOOKALIKES = [
  /paypa[l1]/i,
  /g[o0]{2}gle/i,
  /amaz[o0]n/i,
  /micr[o0]s[o0]ft/i,
  /faceb[o0]{2}k/i,
  /netf[l1]ix/i,
  /app[l1]e-?id/i,
  /sbi-?(online|kyc|login)/i,
  /hdfc-?(verify|login|kyc)/i,
];

function createValidationError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

function isIpHostname(hostname) {
  const cleanHost = hostname.replace(/^\[|\]$/g, "");
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(cleanHost);
  if (ipv4Match) {
    return ipv4Match.slice(1).every((octet) => Number(octet) >= 0 && Number(octet) <= 255);
  }
  if (hostname.startsWith("[") && hostname.endsWith("]") && cleanHost.includes(":")) {
    return true;
  }
  if (/^(0x[0-9a-f]+|\d{8,10})$/i.test(cleanHost)) {
    return true;
  }
  return false;
}

function isPrivateOrLocalHost(hostname) {
  const clean = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (clean === "localhost" || clean.endsWith(".localhost") || clean === "::1") {
    return true;
  }

  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(clean);
  if (!ipv4Match) return false;

  const [a, b] = ipv4Match.slice(1, 3).map(Number);
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}

function countSubdomains(hostname) {
  if (!hostname || isIpHostname(hostname)) return 0;
  const parts = hostname.toLowerCase().split(".").filter(Boolean);
  if (parts.length <= 2) return 0;

  const lastTwo = parts.slice(-2).join(".");
  const registrableLabels = TWO_PART_SUFFIXES.has(lastTwo) ? 3 : 2;
  const withoutWww = parts[0] === "www" ? parts.slice(1) : parts;
  return Math.max(0, withoutWww.length - registrableLabels);
}

/**
 * Validate and normalize a user-supplied URL string without making any network calls.
 * Accepts only valid http:// and https:// URLs.
 * @param {string} rawInput
 */
function validateAndNormalizeUrl(rawInput) {
  if (typeof rawInput !== "string" || !rawInput.trim()) {
    throw createValidationError("Please enter a URL to analyze.");
  }

  const enteredUrl = rawInput.trim();

  if (enteredUrl.length > MAX_URL_LENGTH) {
    throw createValidationError(`URL exceeds the maximum allowed length (${MAX_URL_LENGTH} characters).`);
  }

  if (/[\s\u0000-\u001f\u007f]/.test(enteredUrl)) {
    throw createValidationError("Invalid URL format: URL cannot contain spaces or control characters.");
  }

  if (!/^https?:\/\//i.test(enteredUrl)) {
    throw createValidationError(
      "Unsupported or missing URL scheme. Only http:// and https:// URLs are accepted."
    );
  }

  let parsed;
  try {
    parsed = new URL(enteredUrl);
  } catch {
    throw createValidationError("Malformed URL format. Example: https://example.com");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw createValidationError("Only http:// and https:// URLs are supported.");
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || (!isIpHostname(hostname) && !hostname.includes("."))) {
    throw createValidationError("Invalid URL: please include a valid domain name (e.g., example.com).");
  }

  if (!isIpHostname(hostname)) {
    const labels = hostname.split(".");
    if (labels.some((lbl) => lbl.length === 0)) {
      throw createValidationError("Invalid domain format in URL.");
    }
  }

  return {
    enteredUrl,
    normalizedUrl: parsed.toString(),
    parsed,
  };
}

/**
 * Extract pure lexical features from the validated URL.
 * @param {string} rawInput
 */
function analyzeUrl(rawInput) {
  const { enteredUrl, normalizedUrl, parsed } = validateAndNormalizeUrl(rawInput);

  const hostname = parsed.hostname.toLowerCase();
  const pathAndQuery = `${parsed.pathname}${parsed.search}${parsed.hash}`.toLowerCase();

  const urlLength = normalizedUrl.length;
  const hasIpAddress = isIpHostname(hostname);
  const isPrivateHost = isPrivateOrLocalHost(hostname);
  const subdomainCount = countSubdomains(hostname);
  const hasAtSymbol = enteredUrl.includes("@") || Boolean(parsed.username || parsed.password);
  const percentEncodedCount = (normalizedUrl.match(/%[0-9a-f]{2}/gi) || []).length;
  const hasDoubleSlashRedirect = pathAndQuery.includes("//");

  const bareHost = hostname.replace(/^www\./, "");
  const isShortener = URL_SHORTENERS.has(bareHost) || URL_SHORTENERS.has(hostname);

  const hostSuspiciousWords = SUSPICIOUS_KEYWORDS.filter((word) => hostname.includes(word));
  const pathSuspiciousWords = SUSPICIOUS_KEYWORDS.filter(
    (word) => !hostSuspiciousWords.includes(word) && pathAndQuery.includes(word)
  );
  const allSuspiciousWords = [...hostSuspiciousWords, ...pathSuspiciousWords];

  const hasPunycode = hostname.includes("xn--");
  const tld = hostname.includes(".") ? hostname.split(".").pop() : "";
  const hasRiskyTld = !hasIpAddress && RISKY_TLDS.has(tld);
  const digitCountInHost = (hostname.match(/\d/g) || []).length;
  const hasExcessiveDigitsInHost = !hasIpAddress && digitCountInHost >= 4;
  const matchedLookalike = BRAND_LOOKALIKES.some((pattern) => pattern.test(hostname));

  const usesHttps = parsed.protocol === "https:";
  const hyphenCountInHost = (hostname.match(/-/g) || []).length;

  const featureVector = {
    urlLength,
    hasIpAddress: hasIpAddress ? 1 : 0,
    isPrivateHost: isPrivateHost ? 1 : 0,
    subdomainCount,
    hasAtSymbol: hasAtSymbol ? 1 : 0,
    percentEncodedCount,
    hasDoubleSlashRedirect: hasDoubleSlashRedirect ? 1 : 0,
    isShortener: isShortener ? 1 : 0,
    hostSuspiciousWordCount: hostSuspiciousWords.length,
    pathSuspiciousWordCount: pathSuspiciousWords.length,
    hasPunycode: hasPunycode ? 1 : 0,
    hasRiskyTld: hasRiskyTld ? 1 : 0,
    digitCountInHost,
    matchedLookalike: matchedLookalike ? 1 : 0,
    usesHttps: usesHttps ? 1 : 0,
    hyphenCountInHost,
  };

  return {
    enteredUrl,
    normalizedUrl,
    hostname,
    protocol: parsed.protocol,
    tld,
    urlLength,
    hasIpAddress,
    isPrivateHost,
    subdomainCount,
    hasAtSymbol,
    percentEncodedCount,
    hasDoubleSlashRedirect,
    isShortener,
    hostSuspiciousWords,
    pathSuspiciousWords,
    allSuspiciousWords,
    hasPunycode,
    hasRiskyTld,
    digitCountInHost,
    hasExcessiveDigitsInHost,
    matchedLookalike,
    usesHttps,
    hyphenCountInHost,
    featureVector,
  };
}

module.exports = {
  MAX_URL_LENGTH,
  URL_SHORTENERS,
  SUSPICIOUS_KEYWORDS,
  RISKY_TLDS,
  validateAndNormalizeUrl,
  analyzeUrl,
};
