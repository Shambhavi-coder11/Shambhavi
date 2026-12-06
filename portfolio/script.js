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

// Route "Open PhishGuard" to live local backend (port 5000) when available,
// otherwise keep the static relative link to ../ai/phishguard/frontend/index.html
const phishguardLinks = document.querySelectorAll(".phishguard-launch");
async function wirePhishguardLink() {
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
    // Offline/GitHub Pages fallback uses the relative href in HTML
  } finally {
    clearTimeout(timer);
  }
}

wirePhishguardLink();
