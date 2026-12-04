/**
 * Shared UI helpers for PhishGuard frontend pages.
 */

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatDateTime(isoString) {
  if (!isoString) return "Unknown time";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getClassificationBadgeClass(classification) {
  if (classification === "High Risk") return "badge-high";
  if (classification === "Suspicious") return "badge-suspicious";
  return "badge-safe";
}

export function getScoreToneClass(classification) {
  if (classification === "High Risk") return "high";
  if (classification === "Suspicious") return "suspicious";
  return "safe";
}

/**
 * Client-side validation for user-submitted URLs.
 * Accepts only valid http:// and https:// URLs and rejects malformed input or unsafe schemes.
 */
export function validateUrlInput(rawInput) {
  if (typeof rawInput !== "string" || !rawInput.trim()) {
    return { valid: false, error: "Please enter a URL to check." };
  }

  const trimmed = rawInput.trim();
  if (trimmed.length > 2048) {
    return { valid: false, error: "URL is too long (maximum 2,048 characters)." };
  }

  if (/\s/.test(trimmed)) {
    return { valid: false, error: "Invalid URL: web addresses cannot contain spaces." };
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    return {
      valid: false,
      error: "Please include http:// or https:// at the beginning of the URL (only HTTP/HTTPS URLs are accepted).",
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: "Malformed URL format. Example: https://example.com" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { valid: false, error: "Unsupported URL scheme. Only http:// and https:// are allowed." };
  }

  const host = parsed.hostname;
  if (!host || (!host.includes(".") && !/^(\d{1,3}\.){3}\d{1,3}$/.test(host) && !host.startsWith("["))) {
    return { valid: false, error: "Please enter a URL with a valid domain name or IP host." };
  }

  return { valid: true, url: trimmed, parsed };
}

export function showAlert(container, message, type = "error") {
  if (!container) return;
  container.className = `alert alert-${type}`;
  container.textContent = message;
  container.classList.remove("hidden");
}

export function clearAlert(container) {
  if (!container) return;
  container.textContent = "";
  container.className = "alert hidden";
}

export function initNavigation() {
  const toggleBtn = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  const currentFile = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentFile || (currentFile === "" && href === "index.html")) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
}

document.addEventListener("DOMContentLoaded", initNavigation);
