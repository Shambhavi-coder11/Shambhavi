import { phishguardApi } from "./api.js";
import {
  escapeHtml,
  formatDateTime,
  getClassificationBadgeClass,
  getScoreToneClass,
  showAlert,
} from "./common.js";

const loadingBox = document.getElementById("results-loading");
const errorBox = document.getElementById("results-error");
const emptyBox = document.getElementById("results-empty");
const container = document.getElementById("results-container");

const urlEl = document.getElementById("res-url");
const timestampEl = document.getElementById("res-timestamp");
const classBadgeEl = document.getElementById("res-classification-badge");
const scoreCircleEl = document.getElementById("res-score-circle");
const scoreNumEl = document.getElementById("res-score-num");
const riskLevelBadgeEl = document.getElementById("res-risk-level-badge");
const progressFillEl = document.getElementById("res-progress-fill");
const methodEl = document.getElementById("res-detection-method");
const reportLinkEl = document.getElementById("res-report-link");
const reasonsListEl = document.getElementById("res-reasons-list");
const recsListEl = document.getElementById("res-recommendations-list");
const rulesTbodyEl = document.getElementById("res-rules-tbody");

function renderScan(scan) {
  const tone = getScoreToneClass(scan.classification);
  const badgeClass = getClassificationBadgeClass(scan.classification);

  urlEl.textContent = scan.url;
  timestampEl.textContent = `Scanned on ${formatDateTime(scan.createdAt)}`;

  classBadgeEl.className = `badge ${badgeClass}`;
  classBadgeEl.textContent = scan.classification;

  scoreCircleEl.className = `score-circle ${tone}`;
  scoreNumEl.textContent = String(scan.riskScore);

  riskLevelBadgeEl.className = `badge ${badgeClass}`;
  riskLevelBadgeEl.textContent = `Risk Level: ${scan.riskLevel}`;

  progressFillEl.className = `progress-fill ${tone}`;
  progressFillEl.style.width = `${Math.min(100, Math.max(0, Number(scan.riskScore) || 0))}%`;

  methodEl.textContent = scan.detectionMethod;
  reportLinkEl.href = `report.html?url=${encodeURIComponent(scan.url)}`;

  reasonsListEl.innerHTML = (scan.reasons || [])
    .map((reason) => `<li>${escapeHtml(reason)}</li>`)
    .join("");

  recsListEl.innerHTML = (scan.recommendations || [])
    .map((rec) => `<li>${escapeHtml(rec)}</li>`)
    .join("");

  const allRules = scan.allRules || scan.triggeredRules || [];
  rulesTbodyEl.innerHTML = allRules
    .map((rule) => {
      const statusBadge = rule.triggered
        ? `<span class="badge badge-suspicious">Triggered</span>`
        : `<span class="badge badge-neutral">Not Triggered</span>`;
      const points = rule.scoreContribution > 0 ? `+${rule.scoreContribution}` : "0";
      return `
        <tr>
          <td><strong>${escapeHtml(rule.label)}</strong></td>
          <td>${statusBadge}</td>
          <td class="mono">${escapeHtml(points)}</td>
          <td>${escapeHtml(rule.detail)}</td>
        </tr>
      `;
    })
    .join("");

  container.classList.remove("hidden");
}

async function initResults() {
  const params = new URLSearchParams(window.location.search);
  const scanId = params.get("id");

  if (!scanId) {
    loadingBox.classList.add("hidden");
    emptyBox.classList.remove("hidden");
    return;
  }

  try {
    const data = await phishguardApi.getScanById(scanId);
    loadingBox.classList.add("hidden");
    renderScan(data.scan);
  } catch (err) {
    loadingBox.classList.add("hidden");
    showAlert(errorBox, err.message || "Could not load scan result.", "error");
  }
}

initResults();
