import { phishguardApi } from "./api.js";
import {
  clearAlert,
  escapeHtml,
  formatDateTime,
  showAlert,
  validateUrlInput,
} from "./common.js";

const REPORT_REASONS = [
  "Fake login page",
  "Suspicious email or SMS link",
  "Impersonation of a trusted brand",
  "Suspicious payment request",
  "Other",
];

const STATUS_OPTIONS = [
  "Pending Review",
  "Under Review",
  "Verified Phishing",
  "Dismissed",
];

const form = document.getElementById("report-form");
const urlInput = document.getElementById("report-url");
const reasonSelect = document.getElementById("report-reason");
const descriptionInput = document.getElementById("report-description");
const submitBtn = document.getElementById("report-submit-btn");
const loadingBox = document.getElementById("report-loading");
const alertBox = document.getElementById("report-alert");

const refreshBtn = document.getElementById("reports-refresh-btn");
const listLoading = document.getElementById("reports-list-loading");
const listAlert = document.getElementById("reports-list-alert");
const emptyBox = document.getElementById("reports-empty");
const tableWrap = document.getElementById("reports-table-wrap");
const tbody = document.getElementById("reports-tbody");

function getStatusBadgeClass(status) {
  if (status === "Verified Phishing") return "badge-high";
  if (status === "Under Review") return "badge-suspicious";
  if (status === "Dismissed") return "badge-safe";
  return "badge-neutral";
}

function prefillUrlFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const prefill = params.get("url");
  if (prefill) {
    urlInput.value = prefill;
  }
}

async function loadReports() {
  clearAlert(listAlert);
  listLoading.classList.remove("hidden");
  tableWrap.classList.add("hidden");
  emptyBox.classList.add("hidden");

  try {
    const data = await phishguardApi.getReports();
    listLoading.classList.add("hidden");
    const reports = data.reports || [];

    if (reports.length === 0) {
      emptyBox.classList.remove("hidden");
      return;
    }

    tbody.innerHTML = reports
      .map((report) => {
        const badgeClass = getStatusBadgeClass(report.status);
        const optionsHtml = STATUS_OPTIONS.map(
          (status) =>
            `<option value="${escapeHtml(status)}" ${
              status === report.status ? "selected" : ""
            }>${escapeHtml(status)}</option>`
        ).join("");

        return `
          <tr>
            <td class="url-cell">${escapeHtml(report.url)}</td>
            <td>
              <strong>${escapeHtml(report.reason)}</strong>
              ${
                report.description
                  ? `<div style="color: var(--text-muted); font-size: 0.83rem; margin-top: 0.25rem;">${escapeHtml(
                      report.description
                    )}</div>`
                  : ""
              }
            </td>
            <td>${escapeHtml(formatDateTime(report.createdAt))}</td>
            <td><span class="badge ${badgeClass}">${escapeHtml(report.status)}</span></td>
            <td>
              <div class="action-row">
                <select
                  class="select status-select"
                  aria-label="Status for report ${escapeHtml(report.id)}"
                  data-id="${escapeHtml(report.id)}"
                  style="min-width: 165px; padding: 0.42rem 0.6rem; font-size: 0.85rem;"
                >
                  ${optionsHtml}
                </select>
                <button
                  type="button"
                  class="btn btn-secondary btn-sm update-status-btn"
                  data-id="${escapeHtml(report.id)}"
                >
                  Save
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    tableWrap.classList.remove("hidden");
  } catch (err) {
    listLoading.classList.add("hidden");
    showAlert(listAlert, err.message || "Failed to load reports.", "error");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearAlert(alertBox);

  const urlCheck = validateUrlInput(urlInput.value);
  if (!urlCheck.valid) {
    showAlert(alertBox, urlCheck.error, "error");
    urlInput.focus();
    return;
  }

  const reason = reasonSelect.value.trim();
  if (!REPORT_REASONS.includes(reason)) {
    showAlert(alertBox, "Please choose a valid reason from the dropdown.", "error");
    reasonSelect.focus();
    return;
  }

  const description = descriptionInput.value.trim();
  if (description.length > 1000) {
    showAlert(alertBox, "Description must be 1,000 characters or fewer.", "error");
    descriptionInput.focus();
    return;
  }

  submitBtn.disabled = true;
  loadingBox.classList.remove("hidden");

  try {
    const data = await phishguardApi.createReport({
      url: urlCheck.url,
      reason,
      description,
    });
    showAlert(
      alertBox,
      data.message || "Report submitted with status Pending Review.",
      "success"
    );
    form.reset();
    await loadReports();
  } catch (err) {
    showAlert(alertBox, err.message || "Could not submit phishing report.", "error");
  } finally {
    submitBtn.disabled = false;
    loadingBox.classList.add("hidden");
  }
});

tbody.addEventListener("click", async (event) => {
  const saveBtn = event.target.closest(".update-status-btn");
  if (!saveBtn) return;

  const id = saveBtn.dataset.id;
  const row = saveBtn.closest("tr");
  const select = row?.querySelector(`.status-select[data-id="${id}"]`);
  if (!id || !select) return;

  saveBtn.disabled = true;
  clearAlert(listAlert);

  try {
    await phishguardApi.updateReportStatus(id, select.value);
    showAlert(listAlert, `Report #${id} status updated to "${select.value}".`, "success");
    await loadReports();
  } catch (err) {
    saveBtn.disabled = false;
    showAlert(listAlert, err.message || "Failed to update report status.", "error");
  }
});

refreshBtn.addEventListener("click", loadReports);

prefillUrlFromQuery();
loadReports();
