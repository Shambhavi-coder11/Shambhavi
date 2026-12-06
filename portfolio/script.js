const toggleBtn = document.getElementById("theme-toggle");
if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light");
  });
}

// Interactive certificate category filters
const filterButtons = document.querySelectorAll(".filter-btn");
const certCards = document.querySelectorAll(".cert-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.dataset.filter;
    certCards.forEach((card) => {
      const match = target === "all" || card.dataset.category === target;
      card.classList.toggle("hidden", !match);
    });
  });
});

// Smart PhishGuard launcher: detects if Node backend on port 5000 is live
let phishguardBackendLive = false;
const serverStatusEl = document.getElementById("server-status");
const launcherNoteEl = document.getElementById("launcher-note");
const launchLinks = document.querySelectorAll(".phishguard-launch");

async function checkPhishguardBackend() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 900);
  try {
    await fetch("http://localhost:5000/api/health", {
      mode: "no-cors",
      signal: controller.signal,
    });
    phishguardBackendLive = true;
    if (serverStatusEl) {
      serverStatusEl.textContent = "Backend Server: Live (localhost:5000)";
      serverStatusEl.classList.add("online");
    }
    if (launcherNoteEl) {
      launcherNoteEl.textContent =
        "PhishGuard backend is online on port 5000. Clicking any button opens the full-stack SQLite app directly.";
    }
    launchLinks.forEach((link) => {
      const page = link.dataset.page || "index.html";
      link.href = `http://localhost:5000/${page === "index.html" ? "" : page}`;
      link.target = "_blank";
      link.rel = "noopener";
    });
  } catch {
    phishguardBackendLive = false;
    if (serverStatusEl) {
      serverStatusEl.textContent = "Frontend Mode (Backend port 5000 offline)";
    }
  } finally {
    clearTimeout(timer);
  }
}

checkPhishguardBackend();

// Deterministic client-side PhishGuard v1 heuristic preview
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "rb.gy"];
const SUSPICIOUS_WORDS = ["login", "verify", "update", "account", "secure", "banking", "signin", "confirm", "paypal"];
const RISKY_TLDS = [".xyz", ".top", ".tk", ".ml", ".ga", ".cf", ".gq", ".click", ".zip"];

function analyzeUrlPreview(rawUrl) {
  const input = (rawUrl || "").trim();
  if (!input) {
    return { score: 0, label: "Enter URL", tone: "safe", reasons: ["Type a URL above to preview PhishGuard's heuristic checks."] };
  }

  let normalized = input;
  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(normalized)) {
    normalized = "http://" + normalized;
  }

  let parsed;
  try {
    parsed = new URL(normalized);
  } catch {
    return { score: 45, label: "Suspicious", tone: "suspicious", reasons: ["Malformed URL structure detected."] };
  }

  let score = 0;
  const reasons = [];
  const host = parsed.hostname.toLowerCase();
  const full = parsed.href.toLowerCase();

  if (parsed.protocol !== "https:") {
    score += 12;
    reasons.push("Uses unencrypted HTTP instead of HTTPS (+12).");
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    score += 25;
    reasons.push("Uses a raw IPv4 address instead of a domain name (+25).");
  }
  if (parsed.username || input.includes("@")) {
    score += 22;
    reasons.push("Contains '@' masking pattern inside URL (+22).");
  }
  if (SHORTENERS.includes(host)) {
    score += 20;
    reasons.push(`Uses URL shortening service (${host}) (+20).`);
  }
  const hostHits = SUSPICIOUS_WORDS.filter((w) => host.includes(w));
  if (hostHits.length > 0) {
    score += 15;
    reasons.push(`Sensitive keywords in domain (${hostHits.join(", ")}) (+15).`);
  }
  const pathHits = SUSPICIOUS_WORDS.filter((w) => (parsed.pathname + parsed.search).toLowerCase().includes(w));
  if (pathHits.length >= 2) {
    score += 12;
    reasons.push(`Multiple credential/action keywords in path (${pathHits.join(", ")}) (+12).`);
  } else if (pathHits.length === 1) {
    score += 6;
    reasons.push(`Sensitive keyword in path (${pathHits[0]}) (+6).`);
  }
  const hyphenCount = (host.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    score += 12;
    reasons.push(`Excessive hyphens (${hyphenCount}) in hostname (+12).`);
  } else if (hyphenCount >= 2) {
    score += 6;
    reasons.push(`Multiple hyphens (${hyphenCount}) in hostname (+6).`);
  }
  if (RISKY_TLDS.some((tld) => host.endsWith(tld))) {
    score += 12;
    reasons.push("Uses a high-abuse top-level domain (+12).");
  }
  if (full.length >= 100) {
    score += 15;
    reasons.push(`Long URL length (${full.length} chars) (+15).`);
  } else if (full.length >= 75) {
    score += 8;
    reasons.push(`Moderately long URL (${full.length} chars) (+8).`);
  }

  score = Math.min(100, score);
  if (reasons.length === 0) {
    reasons.push("No high-risk lexical indicators detected in the URL string.");
  }

  let label = "Likely Safe";
  let tone = "safe";
  if (score >= 60) {
    label = "High Risk";
    tone = "high";
  } else if (score >= 30) {
    label = "Suspicious";
    tone = "suspicious";
  }

  return { score, label, tone, reasons };
}

const demoForm = document.getElementById("demo-scan-form");
const demoInput = document.getElementById("demo-url-input");
const demoScoreEl = document.getElementById("demo-score");
const demoBadgeEl = document.getElementById("demo-badge");
const demoBarEl = document.getElementById("demo-bar");
const demoReasonsEl = document.getElementById("demo-reasons");

function renderDemoResult(urlValue) {
  const result = analyzeUrlPreview(urlValue);
  if (demoScoreEl) demoScoreEl.textContent = String(result.score);
  if (demoBadgeEl) {
    demoBadgeEl.textContent = result.label;
    demoBadgeEl.className = `risk-badge ${result.tone}`;
  }
  if (demoBarEl) {
    demoBarEl.style.width = `${result.score}%`;
    demoBarEl.style.backgroundColor =
      result.tone === "high" ? "var(--danger)" : result.tone === "suspicious" ? "var(--warn)" : "var(--safe)";
  }
  if (demoReasonsEl) {
    demoReasonsEl.innerHTML = "";
    result.reasons.forEach((reason) => {
      const li = document.createElement("li");
      li.textContent = reason;
      demoReasonsEl.appendChild(li);
    });
  }
}

if (demoForm && demoInput) {
  renderDemoResult(demoInput.value);
  demoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    renderDemoResult(demoInput.value);
  });
}

document.querySelectorAll(".chip-btn").forEach((chip) => {
  chip.addEventListener("click", () => {
    if (!demoInput) return;
    demoInput.value = chip.dataset.url || "";
    renderDemoResult(demoInput.value);
  });
});
