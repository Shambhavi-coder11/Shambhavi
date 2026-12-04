import { phishguardApi } from "./api.js";
import {
  clearAlert,
  escapeHtml,
  formatDateTime,
  showAlert,
  validateUrlInput,
} from "./common.js";

const form = document.getElementById("home-scan-form");
const urlInput = document.getElementById("home-url-input");
const scanBtn = document.getElementById("home-scan-btn");
const loadingBox = document.getElementById("home-loading");
const alertBox = document.getElementById("home-alert");

const totalScansEl = document.getElementById("stat-total-scans");
const safeScansEl = document.getElementById("stat-safe-scans");
const highRiskEl = document.getElementById("stat-high-risk");
const totalReportsEl = document.getElementById("stat-total-reports");
const statsSubtitleEl = document.getElementById("stats-subtitle");

const latestSafeBadge = document.getElementById("latest-safe-badge");
const latestSafeContent = document.getElementById("latest-safe-content");

async function loadHomeStats() {
  try {
    const data = await phishguardApi.getStats();
    const { stats, latestSafeScan } = data;

    totalScansEl.textContent = String(stats.totalScans ?? 0);
    safeScansEl.textContent = String(stats.likelySafe ?? 0);
    highRiskEl.textContent = String(stats.highRisk ?? 0);
    totalReportsEl.textContent = String(stats.totalReports ?? 0);

    if (latestSafeScan) {
      latestSafeBadge.className = "badge badge-safe";
      latestSafeBadge.textContent = `Likely Safe (${latestSafeScan.riskScore}/100)`;
      latestSafeContent.innerHTML = `
        <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 0.45rem;">
          Checked on ${escapeHtml(formatDateTime(latestSafeScan.createdAt))}
        </p>
        <div class="url-box">${escapeHtml(latestSafeScan.url)}</div>
        <div style="margin-top: 0.85rem;">
          <a href="results.html?id=${encodeURIComponent(latestSafeScan.id)}" class="btn btn-secondary btn-sm">
            View Full Result
          </a>
        </div>
      `;
    } else {
      latestSafeBadge.className = "badge badge-neutral";
      latestSafeBadge.textContent = "No Verified Safe Record Yet";
      latestSafeContent.innerHTML = `
        <p style="color: var(--text-secondary); font-size: 0.93rem;">
          No URLs have passed the <strong>Likely Safe</strong> heuristic check in your database yet.
          Scan a URL above to populate real results.
        </p>
      `;
    }
  } catch (err) {
    statsSubtitleEl.textContent =
      "Backend server is currently offline — start the Node.js API to view live SQLite statistics.";
    latestSafeBadge.className = "badge badge-neutral";
    latestSafeBadge.textContent = "Server Offline";
    latestSafeContent.innerHTML = `
      <p style="color: var(--text-muted); font-size: 0.92rem;">
        ${escapeHtml(err.message)}
      </p>
    `;
  }
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearAlert(alertBox);

    const validation = validateUrlInput(urlInput.value);
    if (!validation.valid) {
      showAlert(alertBox, validation.error, "error");
      urlInput.focus();
      return;
    }

    scanBtn.disabled = true;
    loadingBox.classList.remove("hidden");

    try {
      const response = await phishguardApi.scanUrl(validation.url);
      window.location.href = `results.html?id=${encodeURIComponent(response.scan.id)}`;
    } catch (err) {
      showAlert(alertBox, err.message || "Failed to scan URL.", "error");
    } finally {
      scanBtn.disabled = false;
      loadingBox.classList.add("hidden");
    }
  });
}

loadHomeStats();
