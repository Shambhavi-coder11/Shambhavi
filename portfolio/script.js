const toggleBtn = document.getElementById("theme-toggle");
if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light");
  });
}

// Certificate category filtering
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

// Route "Open PhishGuard" to local backend when running on localhost/file,
// otherwise open live production site https://phishinguard.in
const phishguardLinks = document.querySelectorAll(".phishguard-launch");
async function wirePhishguardLink() {
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.protocol === "file:";
  if (!isLocal) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 800);
  try {
    await fetch("http://localhost:5000/api/health", {
      mode: "no-cors",
      signal: controller.signal,
    });
    phishguardLinks.forEach((link) => {
      link.href = "http://localhost:5000/";
      link.target = "_blank";
      link.rel = "noopener";
    });
  } catch {
    // Keep https://phishinguard.in fallback
  } finally {
    clearTimeout(timer);
  }
}

wirePhishguardLink();
