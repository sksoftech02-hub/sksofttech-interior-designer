// SK Softech Interior Designer — Interactive Logic (Bilingual, Filters, Estimator, Modal, DPDP WhatsApp Form)
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "919168126717";
  const STORAGE_KEY = "sk_interiors_lang";

  const MATERIALS = {
    uv: { coverageSqft: 32, unitKey: "unitSheet", labelEn: "UV Marble Sheet (8×4 ft)" },
    pvc: { coverageSqft: 8.33, unitKey: "unitPanel", labelEn: "PVC Wall Panel (10ft×10in)" },
    louver: { coverageSqft: 4.75, unitKey: "unitPanel", labelEn: "WPC Fluted Louver (9.5ft×6in)" },
    floor: { coverageSqft: 20, unitKey: "unitBox", labelEn: "Wooden Flooring Box (20 sq.ft)" },
    wallpaper: { coverageSqft: 57, unitKey: "unitRoll", labelEn: "Wallpaper Roll (57 sq.ft)" }
  };

  const PROJECTS = {
    "1": { img: "assets/hero-uv-marble.jpg", titleKey: "proj1Title", locKey: "proj1Loc", specKey: "proj1Spec", descKey: "proj1Desc" },
    "2": { img: "assets/portfolio-louvers-flooring.jpg", titleKey: "proj2Title", locKey: "proj2Loc", specKey: "proj2Spec", descKey: "proj2Desc" },
    "3": { img: "assets/portfolio-pop-ceiling.jpg", titleKey: "proj3Title", locKey: "proj3Loc", specKey: "proj3Spec", descKey: "proj3Desc" },
    "4": { img: "assets/portfolio-elevation-hpl.jpg", titleKey: "proj4Title", locKey: "proj4Loc", specKey: "proj4Spec", descKey: "proj4Desc" }
  };

  let currentLang = "en";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "hi" || saved === "en") currentLang = saved;
  } catch (_) {
    // Ignore storage errors in restricted contexts
  }

  function t(key) {
    const dict = window.I18N && window.I18N[currentLang];
    return (dict && dict[key]) || (window.I18N && window.I18N.en[key]) || key;
  }

  function applyLanguage(lang) {
    currentLang = lang === "hi" ? "hi" : "en";
    document.documentElement.lang = currentLang;

    try {
      localStorage.setItem(STORAGE_KEY, currentLang);
    } catch (_) {}

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      const isActive = btn.getAttribute("data-lang-btn") === currentLang;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    updateEstimator();
  }

  // Language switcher listeners
  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.getAttribute("data-lang-btn"));
    });
  });

  // Mobile Menu Drawer
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Portfolio Category Filters
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const match = category === "all" || card.getAttribute("data-category") === category;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // Lightbox Modal
  const modal = document.getElementById("projectModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalTitle = document.getElementById("modalTitle");
  const modalImg = document.getElementById("modalImg");
  const modalLoc = document.getElementById("modalLoc");
  const modalSpec = document.getElementById("modalSpec");
  const modalDesc = document.getElementById("modalDesc");
  const modalWhatsappBtn = document.getElementById("modalWhatsappBtn");

  function openProjectModal(id) {
    const p = PROJECTS[id];
    if (!p || !modal) return;
    const title = t(p.titleKey);
    modalTitle.textContent = title;
    modalImg.src = p.img;
    modalImg.alt = title;
    modalLoc.textContent = t(p.locKey);
    modalSpec.textContent = t(p.specKey);
    modalDesc.textContent = t(p.descKey);

    const msg = `Hello SK Softech Digital, I am interested in this sample from SK Softech Interiors Demo: ${title} (${t(p.specKey)}).`;
    modalWhatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  projectCards.forEach((card) => {
    card.addEventListener("click", () => {
      openProjectModal(card.getAttribute("data-project-id"));
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeProjectModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && modal.classList.contains("is-open")) {
      closeProjectModal();
    }
  });

  // Wall Area & Sheet Estimator
  const estMaterial = document.getElementById("estMaterial");
  const estWidth = document.getElementById("estWidth");
  const estHeight = document.getElementById("estHeight");
  const estWalls = document.getElementById("estWalls");
  const outNetArea = document.getElementById("outNetArea");
  const outBufferArea = document.getElementById("outBufferArea");
  const outUnits = document.getElementById("outUnits");
  const estWhatsappLink = document.getElementById("estWhatsappLink");

  function updateEstimator() {
    if (!estMaterial || !estWidth || !estHeight || !estWalls) return;
    const matKey = estMaterial.value;
    const mat = MATERIALS[matKey] || MATERIALS.uv;
    const width = Math.max(0, parseFloat(estWidth.value) || 0);
    const height = Math.max(0, parseFloat(estHeight.value) || 0);
    const walls = Math.max(1, parseInt(estWalls.value, 10) || 1);

    const netArea = width * height * walls;
    const bufferArea = netArea * 1.1;
    const units = netArea > 0 ? Math.ceil(bufferArea / mat.coverageSqft) : 0;

    const unitLabel = t(mat.unitKey);
    const sqftLabel = t("sqftUnit");

    outNetArea.textContent = `${Math.round(netArea)} ${sqftLabel}`;
    outBufferArea.textContent = `${Math.ceil(bufferArea)} ${sqftLabel}`;
    outUnits.textContent = `${units} ${unitLabel}`;

    const summary = [
      "Hello SK Softech Digital (SK Softech Interiors Demo),",
      `Material: ${mat.labelEn}`,
      `Dimensions: ${width} ft × ${height} ft × ${walls} wall(s)`,
      `Net Area: ${Math.round(netArea)} sq.ft | With 10% buffer: ${Math.ceil(bufferArea)} sq.ft`,
      `Estimated Quantity: ${units} ${window.I18N.en[mat.unitKey]}`,
      "Please share a site quote and catalog."
    ].join("\n");

    estWhatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summary)}`;
  }

  [estMaterial, estWidth, estHeight, estWalls].forEach((el) => {
    if (el) el.addEventListener("input", updateEstimator);
  });

  // DPDP-Compliant Inquiry Form -> WhatsApp
  const inquiryForm = document.getElementById("inquiryForm");
  const formError = document.getElementById("formError");

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("leadName").value.trim();
      const rawPhone = document.getElementById("leadPhone").value.replace(/\D/g, "");
      const city = document.getElementById("leadCity").value.trim();
      const service = document.getElementById("leadService").value;
      const message = document.getElementById("leadMessage").value.trim();
      const consent = document.getElementById("leadConsent").checked;

      const validPhone = rawPhone.length === 10 || (rawPhone.length === 12 && rawPhone.startsWith("91"));
      if (!name || !validPhone || !consent) {
        formError.classList.add("is-visible");
        return;
      }

      formError.classList.remove("is-visible");
      const lines = [
        "New Interior Consultation Inquiry (SK Softech Interiors Demo)",
        `Name: ${name}`,
        `Phone: ${rawPhone}`,
        city ? `City/Locality: ${city}` : null,
        `Service: ${service}`,
        message ? `Notes: ${message}` : null
      ].filter(Boolean);

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  // Initial render
  applyLanguage(currentLang);
})();
