import { escapeHtml } from "./common.js";

const LEARN_ARTICLES = [
  {
    number: "01",
    title: "What is Phishing?",
    category: "Attack Types",
    summary:
      "Phishing is a cyberattack where scammers pretend to be a trusted organization—such as a bank, school, or online store—to trick you into revealing passwords, OTPs, or payment details.",
    example:
      "An email claims 'Your account will be suspended in 2 hours' and urges you to sign in through a deceptive link instead of the official app.",
    warningSigns: [
      "Urgent threats or artificial deadlines pressuring you to act right away.",
      "Requests for passwords, PINs, or one-time passcodes through a web form.",
      "Generic greetings or mismatched sender domains.",
    ],
    tips: [
      "Open the official website or app directly instead of clicking email links.",
      "Turn on Multi-Factor Authentication (MFA/2FA) for important accounts.",
      "Scan unfamiliar links in PhishGuard before opening them.",
    ],
  },
  {
    number: "02",
    title: "What is Smishing?",
    category: "Attack Types",
    summary:
      "Smishing (SMS phishing) targets mobile phones using fake text messages or messaging-app alerts about failed parcel deliveries, KYC updates, or unpaid utility bills.",
    example:
      "A text reads: 'Your courier is held at customs. Pay a small fee at http://bit.ly/demo-track within 12 hours.'",
    warningSigns: [
      "Shortened URLs that hide the actual website domain.",
      "Messages coming from random personal phone numbers rather than verified sender IDs.",
      "Unexpected fees, prize notifications, or urgent KYC expiry warnings.",
    ],
    tips: [
      "Never tap links in unexpected delivery or bank texts.",
      "Check parcel tracking or bank notices inside the official mobile app.",
      "Block and report spam text senders on your device.",
    ],
  },
  {
    number: "03",
    title: "Fake Login Pages",
    category: "Attack Types",
    summary:
      "Attackers copy the exact logo, layout, and colors of real login pages (email, social media, or banking) and host them on lookalike domains to steal credentials you type.",
    example:
      "A sign-in page looks identical to a cloud storage portal, but the browser address bar shows 'https://cloud-login-verify.xyz/auth' instead of the real company domain.",
    warningSigns: [
      "Your password manager does not autofill your saved password.",
      "The domain name in the address bar includes extra words like '-verify' or '-secure'.",
      "An HTTPS padlock is present, but the domain itself belongs to an unrelated site.",
    ],
    tips: [
      "Check the domain right before the first single '/' in the address bar.",
      "Use a password manager—it only autofills on the genuine domain.",
      "Remember that HTTPS only encrypts traffic; phishing sites use HTTPS too.",
    ],
  },
  {
    number: "04",
    title: "QR-Code Phishing (Quishing)",
    category: "Attack Types",
    summary:
      "Quishing hides malicious URLs inside printed or digital QR codes. Because people cannot read raw QR patterns visually, scanners may open fraudulent payment or login sites.",
    example:
      "A sticker placed over a public parking sign or a QR sent by a buyer claiming 'Scan to receive your refund.'",
    warningSigns: [
      "Someone asks you to scan a QR code and enter a PIN just to receive money.",
      "Physical QR stickers visibly pasted over an existing printed sign.",
      "Your camera preview reveals an unfamiliar or shortened web link.",
    ],
    tips: [
      "Always inspect the URL preview shown by your camera before opening it.",
      "Never enter a payment PIN to receive funds.",
      "Copy the decoded link into PhishGuard if anything looks suspicious.",
    ],
  },
  {
    number: "05",
    title: "Social Engineering",
    category: "Attack Types",
    summary:
      "Social engineering manipulates human emotions—fear, panic, curiosity, or helpfulness—so people bypass normal security checks without any software vulnerability.",
    example:
      "A caller pretending to be IT support claims there is an urgent security breach and asks you to read out an OTP or approve a login prompt.",
    warningSigns: [
      "High-pressure tactics demanding secrecy or immediate action.",
      "Unsolicited calls asking for remote screen-sharing access or OTP codes.",
      "Offers that seem far too generous to be realistic.",
    ],
    tips: [
      "Pause and verify through an official helpline number you look up yourself.",
      "Never share OTPs, recovery codes, or passwords with anyone.",
      "Treat unexpected urgency as a red flag rather than an instruction.",
    ],
  },
  {
    number: "06",
    title: "Email Spoofing",
    category: "URL & Email Tricks",
    summary:
      "Email spoofing happens when attackers forge the visible 'From' display name or use a lookalike email domain so a fraudulent message appears to come from someone you trust.",
    example:
      "The display name says 'University Admin', while the actual sender address is 'admin-help@uni-portal-support.com'.",
    warningSigns: [
      "Display name shows a familiar person or brand, but the email domain does not match.",
      "Reply-To address points to a different domain than the sender.",
      "Unexpected attachments such as ZIP archives or HTML files.",
    ],
    tips: [
      "Expand the full sender email header to inspect the domain after '@'.",
      "Confirm unusual financial or password requests via a separate channel.",
      "Avoid opening unexpected HTML or executable attachments.",
    ],
  },
  {
    number: "07",
    title: "URL Spoofing and Lookalike Domains",
    category: "URL & Email Tricks",
    summary:
      "URL spoofing disguises a malicious address using typosquatting (replacing 'l' with '1' or 'o' with '0'), misleading subdomains, or '@' symbols that mask the true host.",
    example:
      "In 'https://accounts.trustedbank.com@verify-user.tk/login', browsers treat everything before '@' as userinfo and actually connect to 'verify-user.tk'.",
    warningSigns: [
      "Substituted letters or numbers (e.g., 'paypa1' or 'g00gle').",
      "Excessive subdomains stacking a real brand name before an unrelated domain.",
      "Presence of '@' inside the URL or punycode ('xn--') prefixes.",
    ],
    tips: [
      "Read the domain right-to-left starting from the extension (.com, .org, .in).",
      "Be extra cautious with links containing '@' or multiple hyphens.",
      "Bookmark your most important login portals.",
    ],
  },
  {
    number: "08",
    title: "How to Identify Suspicious Links",
    category: "URL & Email Tricks",
    summary:
      "Every URL has a predictable structure: scheme (https://), subdomains, main domain, path, and query parameters. Checking these parts takes seconds and catches many lures.",
    example:
      "A link like 'http://198.51.100.12/login/verify-wallet' uses an unencrypted IP host and credential keywords instead of an official domain.",
    warningSigns: [
      "Raw IP address instead of a recognizable domain name.",
      "Unusually long URLs packed with encoded characters (%20) or '//' redirects.",
      "Combination of urgent keywords ('verify', 'suspended', 'otp') and unfamiliar extensions.",
    ],
    tips: [
      "Hover over desktop links (or long-press on mobile) before tapping.",
      "Check both the domain name and whether the context makes sense.",
      "Paste questionable links into PhishGuard instead of opening them directly.",
    ],
  },
  {
    number: "09",
    title: "How to Stay Safe Online",
    category: "Defence & Response",
    summary:
      "Consistent everyday habits stop most account takeovers even when sophisticated phishing lures slip past spam filters.",
    example:
      "Using unique passwords stored in a password manager combined with an authenticator app stops an attacker from reusing a leaked password elsewhere.",
    warningSigns: [
      "Reusing the same password across email, banking, and social accounts.",
      "Skipping browser or operating system security updates.",
      "Remaining signed in on shared or public computers.",
    ],
    tips: [
      "Use a unique, strong password for every account.",
      "Enable app-based or hardware 2FA whenever supported.",
      "Keep your browser, phone OS, and antivirus software up to date.",
    ],
  },
  {
    number: "10",
    title: "What to Do After Clicking a Suspicious Link",
    category: "Defence & Response",
    summary:
      "If you clicked a suspicious link by mistake, acting calmly and quickly can prevent or limit damage—especially if you have not entered credentials or downloaded files.",
    example:
      "You opened a fake login page and typed your password before noticing the wrong domain in the address bar.",
    warningSigns: [
      "You entered a password, OTP, or card number on an unverified page.",
      "A file downloaded automatically after clicking the link.",
      "You notice unfamiliar login alerts or password-reset emails.",
    ],
    tips: [
      "Close the tab immediately and do not enter any further information.",
      "If you typed a password, change it immediately from the official site—and update any other account sharing that password.",
      "If financial details were entered, contact your bank right away to freeze cards or monitor transactions.",
      "Run a malware scan if any file was downloaded, and revoke unfamiliar active sessions.",
    ],
  },
];

const searchInput = document.getElementById("learn-search");
const categorySelect = document.getElementById("learn-category");
const gridEl = document.getElementById("learn-grid");
const emptyEl = document.getElementById("learn-empty");

function renderArticles() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  const category = categorySelect?.value || "All";

  const filtered = LEARN_ARTICLES.filter((item) => {
    const matchesCategory = category === "All" || item.category === category;
    if (!matchesCategory) return false;
    if (!query) return true;

    const haystack = [
      item.title,
      item.category,
      item.summary,
      item.example,
      ...item.warningSigns,
      ...item.tips,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });

  if (filtered.length === 0) {
    gridEl.innerHTML = "";
    emptyEl.classList.remove("hidden");
    return;
  }

  emptyEl.classList.add("hidden");
  gridEl.innerHTML = filtered
    .map(
      (item) => `
      <article class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
          <span class="badge badge-purple">${escapeHtml(item.category)}</span>
          <span class="mono" style="color: var(--text-muted); font-size: 0.85rem;">Guide ${escapeHtml(item.number)}</span>
        </div>

        <h2 style="font-size: 1.2rem; margin-bottom: 0.55rem;">${escapeHtml(item.title)}</h2>
        <p style="color: var(--text-secondary); font-size: 0.94rem;">${escapeHtml(item.summary)}</p>

        <div class="alert alert-info" style="margin-top: 0.9rem; font-size: 0.87rem;">
          <strong>Practical Example:</strong> ${escapeHtml(item.example)}
        </div>

        <div style="margin-top: 1rem;">
          <h3 style="font-size: 0.92rem; color: #fbbf24; margin-bottom: 0.35rem;">Warning Signs</h3>
          <ul class="clean-list" style="font-size: 0.89rem;">
            ${item.warningSigns.map((sign) => `<li>${escapeHtml(sign)}</li>`).join("")}
          </ul>
        </div>

        <div style="margin-top: 0.95rem;">
          <h3 style="font-size: 0.92rem; color: #4ade80; margin-bottom: 0.35rem;">Prevention &amp; Safety Tips</h3>
          <ul class="clean-list" style="font-size: 0.89rem;">
            ${item.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join("")}
          </ul>
        </div>
      </article>
    `
    )
    .join("");
}

searchInput?.addEventListener("input", renderArticles);
categorySelect?.addEventListener("change", renderArticles);

renderArticles();
