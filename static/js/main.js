let DATA = null;
let topZ = 10;

const finderSidebar = document.getElementById("finder-sidebar");
const finderGrid = document.getElementById("finder-grid");
const finderPreview = document.getElementById("finder-preview");
const termBody = document.getElementById("terminal-body");
const termOutput = document.getElementById("term-output");
const termInput = document.getElementById("term-input");
const contactCards = document.getElementById("contact-cards");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function isSafeUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (/^(https?:|mailto:)/i.test(trimmed)) return true;
  if (/^(?:\.\/)?static\//i.test(trimmed) && !trimmed.includes("..")) return true;
  return false;
}

function focusWindow(win) {
  topZ += 1;
  win.style.zIndex = topZ;
}

function openWindow(id) {
  const win = document.getElementById(`win-${id}`);
  const dot = document.getElementById(`dot-${id}`);
  if (!win) return;
  win.classList.add("active");
  if (dot) dot.classList.add("active-dot");
  focusWindow(win);
  if (id === "terminal") termInput?.focus();
}

function closeWindow(id) {
  const win = document.getElementById(`win-${id}`);
  const dot = document.getElementById(`dot-${id}`);
  if (!win) return;
  win.classList.remove("active", "maximized");
  if (dot) dot.classList.remove("active-dot");
}

function minimizeWindow(id) {
  document.getElementById(`win-${id}`)?.classList.remove("active");
}

function toggleMaximize(id) {
  const win = document.getElementById(`win-${id}`);
  if (!win) return;
  win.classList.toggle("maximized");
  focusWindow(win);
}

// Keep mobile first load uncluttered
if (window.innerWidth <= 820) {
  closeWindow("terminal");
}

// Window action bindings
document.querySelectorAll("[data-open]").forEach((el) => {
  el.addEventListener("click", () => openWindow(el.dataset.open));
});
document.querySelectorAll("[data-close]").forEach((el) => {
  el.addEventListener("click", () => closeWindow(el.dataset.close));
});
document.querySelectorAll("[data-min]").forEach((el) => {
  el.addEventListener("click", () => minimizeWindow(el.dataset.min));
});
document.querySelectorAll("[data-max]").forEach((el) => {
  el.addEventListener("click", () => toggleMaximize(el.dataset.max));
});

// Focus & dragging
document.querySelectorAll(".window").forEach((win) => {
  win.addEventListener("mousedown", () => focusWindow(win));

  const bar = win.querySelector(".titlebar");
  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  bar.addEventListener("mousedown", (e) => {
    if (
      window.innerWidth <= 820 ||
      e.target.closest(".traffic-lights") ||
      win.classList.contains("maximized")
    ) {
      return;
    }
    dragging = true;
    focusWindow(win);
    const rect = win.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
  });

  document.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const maxLeft = Math.max(0, window.innerWidth - 100);
    const maxTop = Math.max(54, window.innerHeight - 100);
    const nextLeft = Math.min(maxLeft, Math.max(0, e.clientX - offsetX));
    const nextTop = Math.min(maxTop, Math.max(54, e.clientY - offsetY));
    win.style.left = `${nextLeft}px`;
    win.style.top = `${nextTop}px`;
  });

  document.addEventListener("mouseup", () => {
    dragging = false;
  });
});

// Sync UI text, links, and terminal chrome from portfolio.json
function hydrateProfile(profile) {
  const shortLower = profile.short_name.toLowerCase();
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  document.title = `${profile.name} — Desktop`;
  setText("brand-pill", profile.initials);
  setText("brand-name", `${profile.short_name}OS`);
  setText("status-text", profile.status);
  setText("hero-name", profile.name);
  setText("hero-role", profile.role);
  setText("about-title", `About ${profile.short_name}`);
  setText("about-initials", profile.initials);
  setText("about-name", profile.name);
  setText("about-location", profile.location);
  setText("about-role", profile.role);
  setText("about-bio", profile.bio);
  setText("term-title", `zsh — ${shortLower}@portfolio`);
  setText("term-prompt", `${shortLower}@os ~ %`);

  const welcomeEl = document.getElementById("term-welcome");
  if (welcomeEl) {
    welcomeEl.innerHTML = `Welcome to ${escapeHtml(profile.short_name)}OS Terminal. Type <span>help</span> to begin.`;
  }

  const resumeLink = document.getElementById("resume-link");
  if (resumeLink) {
    if (isSafeUrl(profile.resume)) {
      resumeLink.href = profile.resume;
      resumeLink.hidden = false;
    } else {
      resumeLink.hidden = true;
    }
  }

  if (contactCards) {
    const cards = [];
    if (profile.email) {
      cards.push(`
        <a class="contact-card" href="mailto:${escapeHtml(profile.email)}">
          <strong>Email</strong><span>${escapeHtml(profile.email)}</span>
        </a>
      `);
    }
    if (isSafeUrl(profile.github)) {
      cards.push(`
        <a class="contact-card" href="${escapeHtml(profile.github)}" target="_blank" rel="noopener noreferrer">
          <strong>GitHub</strong><span>Explore repositories</span>
        </a>
      `);
    }
    if (isSafeUrl(profile.linkedin)) {
      cards.push(`
        <a class="contact-card" href="${escapeHtml(profile.linkedin)}" target="_blank" rel="noopener noreferrer">
          <strong>LinkedIn</strong><span>Connect professionally</span>
        </a>
      `);
    }
    if (isSafeUrl(profile.resume)) {
      cards.push(`
        <a class="contact-card" href="${escapeHtml(profile.resume)}" target="_blank" rel="noopener noreferrer">
          <strong>Resume</strong><span>Open PDF</span>
        </a>
      `);
    }
    contactCards.innerHTML = cards.join("");
  }
}

// Data-driven Finder
function renderSidebar() {
  const folders = ["All", ...new Set(DATA.projects.map((p) => p.folder))];
  finderSidebar.innerHTML =
    `<div class="sidebar-label">Locations</div>` +
    folders
      .map((folder, idx) => {
        const label = folder === "All" ? "All Projects" : folder;
        return `<button type="button" class="side-item ${idx === 0 ? "active" : ""}" data-folder="${escapeHtml(folder)}">${escapeHtml(label)}</button>`;
      })
      .join("");

  finderSidebar.querySelectorAll(".side-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      finderSidebar.querySelectorAll(".side-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderFinder(btn.dataset.folder);
    });
  });
}

function renderPreview(project) {
  if (!project) {
    finderPreview.innerHTML = `<p class="muted">Select a project folder to inspect details.</p>`;
    return;
  }
  const pills = project.stack.map((t) => `<span class="pill">${escapeHtml(t)}</span>`).join("");
  const linkHtml = isSafeUrl(project.link)
    ? `<a class="preview-link" href="${escapeHtml(project.link)}" target="_blank" rel="noopener noreferrer">Open Project →</a>`
    : "";

  finderPreview.innerHTML = `
    <h3>${escapeHtml(project.title)}</h3>
    <p class="muted" style="margin: 4px 0 10px;">${escapeHtml(project.tag)}</p>
    <p>${escapeHtml(project.summary)}</p>
    <div class="pill-row">${pills}</div>
    ${linkHtml}
  `;
}

function renderFinder(folder = "All") {
  const list =
    folder === "All"
      ? DATA.projects
      : DATA.projects.filter((p) => p.folder === folder);

  if (!list.length) {
    finderGrid.innerHTML = `<p class="muted">No projects in this folder yet.</p>`;
    renderPreview(null);
    return;
  }

  finderGrid.innerHTML = list
    .map(
      (p, idx) => `
      <button type="button" class="folder-tile ${idx === 0 ? "selected" : ""}" data-id="${escapeHtml(p.id)}">
        <div class="folder-glyph"></div>
        <div class="folder-title">${escapeHtml(p.title)}</div>
        <div class="folder-sub">${escapeHtml(p.folder)}</div>
      </button>
    `
    )
    .join("");

  renderPreview(list[0]);

  finderGrid.querySelectorAll(".folder-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      finderGrid.querySelectorAll(".folder-tile").forEach((t) => t.classList.remove("selected"));
      tile.classList.add("selected");
      const found = DATA.projects.find((p) => p.id === tile.dataset.id);
      renderPreview(found);
    });
  });
}

// Interactive Terminal
const COMMANDS = {
  help: () =>
    "Available commands:\n  whoami    - About me\n  skills    - Technical stack\n  projects  - Featured work\n  resume    - Open resume PDF\n  contact   - Email & links\n  clear     - Clear terminal",
  whoami: () => `${DATA.profile.name}\n${DATA.profile.role}\n${DATA.profile.bio}`,
  skills: () =>
    Object.entries(DATA.skills)
      .map(([k, v]) => `[${k}]\n  ${v.join(", ")}`)
      .join("\n"),
  projects: () =>
    DATA.projects.map((p) => `• ${p.title} (${p.tag})`).join("\n"),
  resume: () => {
    if (!isSafeUrl(DATA.profile.resume)) return "No resume file configured.";
    window.open(DATA.profile.resume, "_blank", "noopener,noreferrer");
    return `Opening ${DATA.profile.resume}...`;
  },
  contact: () =>
    `Email: ${DATA.profile.email}\nGitHub: ${DATA.profile.github}\nLinkedIn: ${DATA.profile.linkedin}`,
};

function appendLine(text, cls) {
  const div = document.createElement("div");
  div.className = `term-line ${cls}`;
  div.textContent = text;
  termOutput.appendChild(div);
  termBody.scrollTop = termBody.scrollHeight;
}

termBody.addEventListener("click", () => termInput.focus());
termInput.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const cmd = termInput.value.trim().toLowerCase();
  termInput.value = "";
  if (!cmd) return;

  if (cmd === "clear") {
    termOutput.innerHTML = "";
    return;
  }
  if (!DATA) {
    appendLine("Still loading portfolio data. Try again in a moment.", "out");
    return;
  }

  appendLine(`${DATA.profile.short_name.toLowerCase()}@os ~ % ${cmd}`, "cmd");
  const fn = Object.hasOwn(COMMANDS, cmd) ? COMMANDS[cmd] : null;
  appendLine(fn ? fn() : `zsh: command not found: ${cmd}. Try 'help'.`, "out");
});

// Live Clock
function updateClock() {
  const clockEl = document.getElementById("live-clock");
  if (!clockEl) return;
  clockEl.textContent = new Date().toLocaleString("en-IN", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
updateClock();
setInterval(updateClock, 1000);

// Initialize from static JSON (works on GitHub Pages)
async function initPortfolio() {
  try {
    const res = await fetch("static/data/portfolio.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    hydrateProfile(DATA.profile);
    renderSidebar();
    renderFinder("All");
  } catch (err) {
    finderPreview.innerHTML = `<p class="muted">Failed to load static/data/portfolio.json (${escapeHtml(err.message)}). Serve over http:// instead of opening index.html directly.</p>`;
    appendLine(`Error loading portfolio data: ${err.message}`, "out");
  }
}

initPortfolio();