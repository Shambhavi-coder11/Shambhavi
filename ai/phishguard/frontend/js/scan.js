import { phishguardApi } from "./api.js";
import { clearAlert, showAlert, validateUrlInput } from "./common.js";

const form = document.getElementById("scanner-form");
const urlInput = document.getElementById("scan-url-input");
const submitBtn = document.getElementById("scan-submit-btn");
const loadingBox = document.getElementById("scan-loading");
const alertBox = document.getElementById("scan-alert");
const sampleButtons = document.querySelectorAll(".sample-url-btn");

sampleButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    urlInput.value = btn.dataset.url || "";
    clearAlert(alertBox);
    urlInput.focus();
  });
});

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

    submitBtn.disabled = true;
    loadingBox.classList.remove("hidden");

    try {
      const data = await phishguardApi.scanUrl(validation.url);
      window.location.href = `results.html?id=${encodeURIComponent(data.scan.id)}`;
    } catch (err) {
      showAlert(alertBox, err.message || "Unable to complete URL scan.", "error");
    } finally {
      submitBtn.disabled = false;
      loadingBox.classList.add("hidden");
    }
  });
}
