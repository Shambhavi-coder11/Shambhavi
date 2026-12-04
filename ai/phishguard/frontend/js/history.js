import { phishguardApi } from "./api.js";
import {
  clearAlert,
  escapeHtml,
  formatDateTime,
  getClassificationBadgeClass,
  showAlert,
} from "./common.js";

const searchInput = document.getElementById("history-search");
const filterSelect = document.getElementById("history-filter");
const refreshBtn = document.getElementById("history-refresh-btn");
const loadingBox = document.getElementById("history-loading");
const alertBox = document.getElementById("history-alert");
const emptyBox = document.getElementById("history-empty");
const tableWrap = document.getElementById("history-table-wrap");
const tbody = document.getElementById("history-tbody");

let searchTimer = null;

async function loadHistory() {
  clearAlert(alertBox);
  loadingBox.classList.remove("hidden");
  tableWrap.classList.add("hidden");
  emptyBox.classList.add("hidden");

  try {
    const data = await phishguardApi.getHistory({
      search: searchInput.value,
      classification: filterSelect.value,
    });

    loadingBox.classList.add("hidden");
    const scans = data.scans || [];

    if (scans.length === 0) {
      emptyBox.classList.remove("hidden");
      return;
    }

    tbody.innerHTML = scans
      .map((scan) => {
        const badgeClass = getClassificationBadgeClass(scan.classification);
        return `
          <tr>
            <td class="url-cell">${escapeHtml(scan.url)}</td>
            <td>${escapeHtml(formatDateTime(scan.createdAt))}</td>
            <td><span class="badge ${badgeClass}">${escapeHtml(scan.classification)}</span></td>
            <td class="mono">${escapeHtml(scan.riskScore)}/100</td>
            <td>${escapeHtml(scan.detectionMethod)}</td>
            <td>
              <div class="action-row">
                <a href="results.html?id=${encodeURIComponent(scan.id)}" class="btn btn-secondary btn-sm">
                  View Result
                </a>
                <button
                  type="button"
                  class="btn btn-danger btn-sm delete-scan-btn"
                  data-id="${escapeHtml(scan.id)}"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    tableWrap.classList.remove("hidden");
  } catch (err) {
    loadingBox.classList.add("hidden");
    showAlert(alertBox, err.message || "Failed to load scan history.", "error");
  }
}

tbody.addEventListener("click", async (event) => {
  const deleteBtn = event.target.closest(".delete-scan-btn");
  if (!deleteBtn) return;

  const id = deleteBtn.dataset.id;
  if (!id) return;

  const confirmed = window.confirm("Delete this scan record from SQLite history?");
  if (!confirmed) return;

  deleteBtn.disabled = true;
  clearAlert(alertBox);

  try {
    await phishguardApi.deleteScan(id);
    showAlert(alertBox, "Scan record deleted.", "success");
    await loadHistory();
  } catch (err) {
    deleteBtn.disabled = false;
    showAlert(alertBox, err.message || "Could not delete scan record.", "error");
  }
});

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadHistory, 220);
});

filterSelect.addEventListener("change", loadHistory);
refreshBtn.addEventListener("click", loadHistory);

loadHistory();
