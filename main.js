/* =========================================================================
   GUNPLA.REGISTRY — APP LOGIC
   Organized into clear modules: DATA, STATE, RENDER, EVENTS, STORAGE, UTIL
   ========================================================================= */

/* ---------------------------------------------------------------------
   1. GRADE CONFIG
   Add a new grade later by adding one entry here — every part of the UI
   (badges, card rails, filter dropdown) reads from this object.
   --------------------------------------------------------------------- */
const GRADE_CONFIG = {
  HG: { label: "High Grade", color: "#00e5ff" },
  RG: { label: "Real Grade", color: "#9d7fff" },
  MG: { label: "Master Grade", color: "#ff9f43" },
  // Example for future expansion:
  // PG: { label: "Perfect Grade", color: "#ff5470" },
};

/* ---------------------------------------------------------------------
   2. GUNDAM DATABASE
   Sample kit archive. `image` is left as a data field for future use
   (e.g. swapping in real box-art URLs) — the UI currently renders a
   generated HUD icon per grade so the app works with zero external assets.
   --------------------------------------------------------------------- */
const GUNDAM_DATABASE = [
  { id: 1,  name: "RX-78-2 Gundam",              grade: "HG", series: "Mobile Suit Gundam",      image: "images/rx78.png" },
  { id: 2,  name: "MS-06S Char's Zaku II",        grade: "HG", series: "Mobile Suit Gundam",      image: "images/zaku2.png" },
  { id: 3,  name: "RX-78-2 Gundam",               grade: "RG", series: "Mobile Suit Gundam",      image: "images/rx78-rg.png" },
  { id: 4,  name: "RX-78-2 Gundam Ver. 3.0",      grade: "MG", series: "Mobile Suit Gundam",      image: "images/rx78-mg.png" },
  { id: 5,  name: "GAT-X105 Strike Gundam",       grade: "HG", series: "Gundam SEED",             image: "images/strike.png" },
  { id: 6,  name: "ZGMF-X10A Freedom Gundam",     grade: "RG", series: "Gundam SEED",             image: "images/freedom.png" },
  { id: 7,  name: "ZGMF-X09A Justice Gundam",     grade: "MG", series: "Gundam SEED",             image: "images/justice.png" },
  { id: 8,  name: "GAT-X102 Duel Gundam",         grade: "HG", series: "Gundam SEED",             image: "images/duel.png" },
  { id: 9,  name: "ZGMF-X20A Strike Freedom Gundam", grade: "RG", series: "Gundam SEED Destiny",  image: "images/strikefreedom.png" },
  { id: 10, name: "ZGMF-X42S Destiny Gundam",     grade: "HG", series: "Gundam SEED Destiny",     image: "images/destiny.png" },
  { id: 11, name: "ZGMF-X19A Infinite Justice",   grade: "MG", series: "Gundam SEED Destiny",     image: "images/infinitejustice.png" },
  { id: 12, name: "ASW-G-08 Gundam Barbatos",     grade: "HG", series: "Iron-Blooded Orphans",    image: "images/barbatos.png" },
  { id: 13, name: "ASW-G-08 Gundam Barbatos Lupus", grade: "HG", series: "Iron-Blooded Orphans",  image: "images/barbatoslupus.png" },
  { id: 14, name: "ASW-G-01 Gundam Bael",         grade: "MG", series: "Iron-Blooded Orphans",    image: "images/bael.png" },
  { id: 15, name: "RX-0 Unicorn Gundam",          grade: "HG", series: "Mobile Suit Gundam Unicorn", image: "images/unicorn.png" },
  { id: 16, name: "RX-0 Unicorn Gundam",          grade: "RG", series: "Mobile Suit Gundam Unicorn", image: "images/unicorn-rg.png" },
  { id: 17, name: "RX-0 Unicorn Gundam",          grade: "MG", series: "Mobile Suit Gundam Unicorn", image: "images/unicorn-mg.png" },
  { id: 18, name: "RX-0[N] Banshee Norn",         grade: "HG", series: "Mobile Suit Gundam Unicorn", image: "images/banshee.png" },
  { id: 19, name: "XXXG-01W Wing Gundam",         grade: "HG", series: "Gundam Wing",             image: "images/wing.png" },
  { id: 20, name: "XXXG-01W Wing Gundam Zero",    grade: "MG", series: "Gundam Wing",             image: "images/wingzero.png" },
  { id: 21, name: "XXXG-01D Gundam Deathscythe",  grade: "HG", series: "Gundam Wing",             image: "images/deathscythe.png" },
  { id: 22, name: "GN-001 Gundam Exia",           grade: "HG", series: "Mobile Suit Gundam 00",   image: "images/exia.png" },
  { id: 23, name: "GN-001 Gundam Exia",           grade: "RG", series: "Mobile Suit Gundam 00",   image: "images/exia-rg.png" },
  { id: 24, name: "GN-0000 00 Gundam",            grade: "MG", series: "Mobile Suit Gundam 00",   image: "images/00gundam.png" },
  { id: 25, name: "XVX-016 Gundam Aerial",        grade: "HG", series: "Witch from Mercury",      image: "images/aerial.png" },
  { id: 26, name: "XVX-016RN Gundam Aerial Rebuild", grade: "HG", series: "Witch from Mercury",   image: "images/aerialrebuild.png" },
  { id: 27, name: "CAT1-X1/3 Gundam Calibarn",    grade: "HG", series: "Witch from Mercury",      image: "images/calibarn.png" },
  { id: 28, name: "F91 Gundam F91",               grade: "MG", series: "Mobile Suit Gundam F91",  image: "images/f91.png" },
];

/* ---------------------------------------------------------------------
   3. STATE
   --------------------------------------------------------------------- */
let buildList = [];              // array of { ...kitData, status }
let activeKitId = null;          // id currently open in modal
let searchTerm = "";
let gradeFilterValue = "All";
let seriesFilterValue = "All";

const STORAGE_KEY = "gunpla-build-list";

/* ---------------------------------------------------------------------
   4. DOM REFS
   --------------------------------------------------------------------- */
const kitGrid = document.getElementById("kitGrid");
const kitEmptyState = document.getElementById("kitEmptyState");
const buildGrid = document.getElementById("buildGrid");
const buildEmptyState = document.getElementById("buildEmptyState");
const searchInput = document.getElementById("searchInput");
const gradeFilter = document.getElementById("gradeFilter");
const seriesFilter = document.getElementById("seriesFilter");
const resultCount = document.getElementById("resultCount");
const toastContainer = document.getElementById("toastContainer");

const modalOverlay = document.getElementById("modalOverlay");
const modalClose = document.getElementById("modalClose");
const modalImage = document.getElementById("modalImage");
const modalGradeBadge = document.getElementById("modalGradeBadge");
const modalSeries = document.getElementById("modalSeries");
const modalName = document.getElementById("modalName");
const modalCurrentStatus = document.getElementById("modalCurrentStatus");
const modalRemoveBtn = document.getElementById("modalRemoveBtn");
const statusButtons = document.querySelectorAll(".status-btn");

const navbar = document.getElementById("navbar");
const navLinks = document.getElementById("navLinks");
const hamburger = document.getElementById("hamburger");

const statTotal = document.getElementById("statTotal");
const statBuilding = document.getElementById("statBuilding");
const statBuilt = document.getElementById("statBuilt");

/* ---------------------------------------------------------------------
   5. UTIL — HUD icon generator (per-grade mecha-head glyph, no assets needed)
   --------------------------------------------------------------------- */
function kitIconSVG() {
  return `
    <svg class="kit-icon" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M32 6 L50 16 V32 C50 44 42 54 32 58 C22 54 14 44 14 32 V16 Z" stroke="currentColor" stroke-width="2.5" fill="rgba(255,255,255,0.03)"/>
      <path d="M20 26 H44" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="26" cy="34" r="3.5" stroke="currentColor" stroke-width="2.5"/>
      <circle cx="38" cy="34" r="3.5" stroke="currentColor" stroke-width="2.5"/>
      <path d="M22 44 Q32 50 42 44" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M32 6 V16" stroke="currentColor" stroke-width="2.5"/>
    </svg>`;
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------------------------------------------------------------------
   6. STORAGE
   --------------------------------------------------------------------- */
function saveBuildList() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(buildList));
}

function loadBuildList() {
  const raw = localStorage.getItem(STORAGE_KEY);
  buildList = raw ? JSON.parse(raw) : [];
}

/* ---------------------------------------------------------------------
   7. FILTERING / SEARCH
   --------------------------------------------------------------------- */
function populateSeriesFilter() {
  const seriesSet = [...new Set(GUNDAM_DATABASE.map((k) => k.series))].sort();
  seriesSet.forEach((series) => {
    const opt = document.createElement("option");
    opt.value = series;
    opt.textContent = series;
    seriesFilter.appendChild(opt);
  });
}

function getFilteredKits() {
  return GUNDAM_DATABASE.filter((kit) => {
    const matchesSearch = kit.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGrade = gradeFilterValue === "All" || kit.grade === gradeFilterValue;
    const matchesSeries = seriesFilterValue === "All" || kit.series === seriesFilterValue;
    return matchesSearch && matchesGrade && matchesSeries;
  });
}

/* ---------------------------------------------------------------------
   8. RENDER — Archive (Add Gundam) grid
   --------------------------------------------------------------------- */
function renderKitGrid() {
  const kits = getFilteredKits();
  kitGrid.innerHTML = "";

  kitEmptyState.hidden = kits.length !== 0;
  resultCount.textContent = `${kits.length} unit${kits.length === 1 ? "" : "s"}`;

  kits.forEach((kit, index) => {
    const grade = GRADE_CONFIG[kit.grade] || { label: kit.grade, color: "#00e5ff" };
    const isAdded = buildList.some((b) => b.id === kit.id);

    const card = document.createElement("article");
    card.className = "kit-card";
    card.style.setProperty("--grade-color", grade.color);
    card.style.setProperty("--grade-tint", grade.color + "29");
    card.style.animationDelay = `${Math.min(index, 12) * 0.04}s`;
    card.dataset.id = kit.id;

    card.innerHTML = `
      <div class="kit-card-art">${kitIconSVG()}</div>
      <div class="kit-card-body">
        <p class="kit-card-series">${escapeHTML(kit.series)}</p>
        <h3 class="kit-card-name">${escapeHTML(kit.name)}</h3>
        <div class="kit-card-footer">
          <span class="badge">${kit.grade} · ${grade.label}</span>
          <button class="add-btn ${isAdded ? "added" : ""}" aria-label="Add to build list" data-add="${kit.id}">
            ${isAdded ? checkIconSVG() : plusIconSVG()}
          </button>
        </div>
      </div>
    `;

    // Clicking the card (but not the add button) opens the modal only if it's in the build list
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-add]")) return;
      if (buildList.some((b) => b.id === kit.id)) openModal(kit.id);
    });

    kitGrid.appendChild(card);
  });

  // Wire up add buttons
  kitGrid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      addToBuildList(Number(btn.dataset.add));
    });
  });
}

function plusIconSVG() {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
}
function checkIconSVG() {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/* ---------------------------------------------------------------------
   9. RENDER — Build List (hangar) grid
   --------------------------------------------------------------------- */
function renderBuildGrid() {
  buildGrid.innerHTML = "";
  buildEmptyState.hidden = buildList.length !== 0;

  buildList.forEach((kit) => {
    const grade = GRADE_CONFIG[kit.grade] || { label: kit.grade, color: "#00e5ff" };

    const card = document.createElement("article");
    card.className = "kit-card build-card";
    card.style.setProperty("--grade-color", grade.color);
    card.style.setProperty("--grade-tint", grade.color + "29");
    card.dataset.id = kit.id;

    card.innerHTML = `
      <div class="kit-card-art">${kitIconSVG()}</div>
      <div class="kit-card-body">
        <p class="kit-card-series">${escapeHTML(kit.series)}</p>
        <h3 class="kit-card-name">${escapeHTML(kit.name)}</h3>
        <div class="kit-card-footer">
          <span class="badge">${kit.grade}</span>
          <span class="status-badge ${kit.status}">${kit.status}</span>
        </div>
      </div>
    `;

    card.addEventListener("click", () => openModal(kit.id));
    buildGrid.appendChild(card);
  });

  updateStats();
}

/* ---------------------------------------------------------------------
   10. BUILD LIST ACTIONS
   --------------------------------------------------------------------- */
function addToBuildList(kitId) {
  const alreadyAdded = buildList.some((b) => b.id === kitId);
  if (alreadyAdded) {
    showToast("Already in your Build List", "error");
    return;
  }

  const kit = GUNDAM_DATABASE.find((k) => k.id === kitId);
  if (!kit) return;

  buildList.push({ ...kit, status: "Pending" });
  saveBuildList();
  renderKitGrid();   // refresh add-button state
  renderBuildGrid();
  showToast("Added to Build List!");
}

function removeFromBuildList(kitId) {
  buildList = buildList.filter((b) => b.id !== kitId);
  saveBuildList();
  renderKitGrid();
  renderBuildGrid();
  showToast("Removed from Build List");
}

function updateStatus(kitId, status) {
  const kit = buildList.find((b) => b.id === kitId);
  if (!kit) return;
  kit.status = status;
  saveBuildList();
  renderBuildGrid();
  updateModalStatusUI(status);
}

function updateStats() {
  statTotal.textContent = buildList.length;
  statBuilding.textContent = buildList.filter((k) => k.status === "Building").length;
  statBuilt.textContent = buildList.filter((k) => k.status === "Built").length;
}

/* ---------------------------------------------------------------------
   11. MODAL
   --------------------------------------------------------------------- */
function openModal(kitId) {
  const kit = buildList.find((b) => b.id === kitId);
  if (!kit) return;

  activeKitId = kitId;
  const grade = GRADE_CONFIG[kit.grade] || { label: kit.grade, color: "#00e5ff" };

  modalImage.innerHTML = kitIconSVG();
  modalImage.style.setProperty("--grade-color", grade.color);
  modalGradeBadge.textContent = `${kit.grade} · ${grade.label}`;
  modalGradeBadge.style.setProperty("--grade-color", grade.color);
  modalGradeBadge.style.setProperty("--grade-tint", grade.color + "29");
  modalSeries.textContent = kit.series;
  modalName.textContent = kit.name;

  updateModalStatusUI(kit.status);

  modalOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modalOverlay.classList.remove("open");
  document.body.style.overflow = "";
  activeKitId = null;
}

function updateModalStatusUI(status) {
  modalCurrentStatus.textContent = status;
  modalCurrentStatus.className = `status-badge ${status}`;

  statusButtons.forEach((btn) => {
    btn.classList.remove("active-pending", "active-building", "active-built");
    if (btn.dataset.status === status) {
      btn.classList.add(`active-${status.toLowerCase()}`);
    }
  });
}

/* ---------------------------------------------------------------------
   12. TOASTS
   --------------------------------------------------------------------- */
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type === "error" ? "toast-error" : ""}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  // Remove after animation completes (matches CSS toast-out delay + duration)
  setTimeout(() => toast.remove(), 3100);
}

/* ---------------------------------------------------------------------
   13. NAVIGATION — smooth scroll, active link, hamburger, scroll spy
   --------------------------------------------------------------------- */
function initNav() {
  document.querySelectorAll("[data-nav]").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });

  hamburger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    hamburger.classList.toggle("open", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
  });

  document.getElementById("startBuildingBtn").addEventListener("click", () => {
    document.getElementById("add-gundam").scrollIntoView({ behavior: "smooth" });
  });

  // Scroll-spy: highlight nav link for section in view
  const sections = document.querySelectorAll("section[id]");
  const navLinkEls = document.querySelectorAll(".nav-link");

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinkEls.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spyObserver.observe(s));
}

/* ---------------------------------------------------------------------
   14. FADE-IN ON SCROLL
   --------------------------------------------------------------------- */
function initFadeIn() {
  const fadeEls = document.querySelectorAll(".fade-in");
  const fadeObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  fadeEls.forEach((el) => fadeObserver.observe(el));
}

/* ---------------------------------------------------------------------
   15. BUTTON RIPPLE EFFECT
   --------------------------------------------------------------------- */
function initRipple() {
  document.querySelectorAll(".btn-ripple").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const rect = btn.getBoundingClientRect();
      btn.style.setProperty("--ripple-x", `${e.clientX - rect.left}px`);
      btn.style.setProperty("--ripple-y", `${e.clientY - rect.top}px`);
      btn.classList.remove("rippling");
      // eslint-disable-next-line no-unused-expressions
      void btn.offsetWidth; // force reflow to restart animation
      btn.classList.add("rippling");
    });
  });
}

/* ---------------------------------------------------------------------
   16. EVENT WIRING
   --------------------------------------------------------------------- */
function initEvents() {
  searchInput.addEventListener("input", (e) => {
    searchTerm = e.target.value.trim();
    renderKitGrid();
  });

  gradeFilter.addEventListener("change", (e) => {
    gradeFilterValue = e.target.value;
    renderKitGrid();
  });

  seriesFilter.addEventListener("change", (e) => {
    seriesFilterValue = e.target.value;
    renderKitGrid();
  });

  modalClose.addEventListener("click", closeModal);

  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalOverlay.classList.contains("open")) closeModal();
  });

  statusButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (activeKitId !== null) updateStatus(activeKitId, btn.dataset.status);
    });
  });

  modalRemoveBtn.addEventListener("click", () => {
    if (activeKitId !== null) {
      removeFromBuildList(activeKitId);
      closeModal();
    }
  });
}

/* ---------------------------------------------------------------------
   17. INIT
   --------------------------------------------------------------------- */
function init() {
  loadBuildList();
  populateSeriesFilter();
  renderKitGrid();
  renderBuildGrid();
  initNav();
  initFadeIn();
  initRipple();
  initEvents();
}

document.addEventListener("DOMContentLoaded", init);