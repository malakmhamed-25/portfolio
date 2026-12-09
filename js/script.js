(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-enabled");

  const THEME_STORAGE_KEY = "portfolio-theme";
  const DEFAULT_THEME = "dark";

  /* ------------------------------------------------------------------------
     Theme Toggle (Dark Mode Default)
     ------------------------------------------------------------------------ */
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    const resolvedTheme = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", resolvedTheme);

    if (themeMeta) {
      themeMeta.setAttribute(
        "content",
        resolvedTheme === "light" ? "#f8fafc" : "#070b14"
      );
    }

    if (themeToggleBtn) {
      const isLight = resolvedTheme === "light";
      themeToggleBtn.setAttribute("aria-pressed", String(isLight));
      themeToggleBtn.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
      );
    }
  }

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === "light" || saved === "dark" ? saved : DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }

  applyTheme(getSavedTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggleBtn = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  function setMenuState(open) {
    if (!menuToggleBtn || !primaryNav) return;
    primaryNav.classList.toggle("is-open", open);
    menuToggleBtn.setAttribute("aria-expanded", String(open));
    menuToggleBtn.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  }

  if (menuToggleBtn && primaryNav) {
    menuToggleBtn.addEventListener("click", () => {
      const isOpen = primaryNav.classList.contains("is-open");
      setMenuState(!isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        setMenuState(false);
        menuToggleBtn.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        primaryNav.classList.contains("is-open") &&
        !primaryNav.contains(event.target) &&
        !menuToggleBtn.contains(event.target)
      ) {
        setMenuState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     Active Navigation Link Highlight on Scroll
     ------------------------------------------------------------------------ */
  const trackedSections = Array.from(
    document.querySelectorAll("main section[id]")
  );

  if ("IntersectionObserver" in window && trackedSections.length > 0 && navLinks.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const matches = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("active", matches);
          });
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     Contact Form Static Feedback (No Backend)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");

  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const nameInput = document.getElementById("contact-name");
      const senderName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : "there";
      formFeedback.textContent = `Thanks, ${senderName}! This static demo form validated your message.`;
      contactForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     Certificate & Education Media Lightbox Modal
     ------------------------------------------------------------------------ */
  const certModal = document.getElementById("cert-modal");
  const certModalClose = document.getElementById("cert-modal-close");
  const certModalTitle = document.getElementById("cert-modal-title");
  const certModalImg = document.getElementById("cert-modal-img");
  const certTriggers = Array.from(document.querySelectorAll("[data-cert-open]"));

  const DEFAULT_MODAL_SRC = "images/cisco-hardware-cert.jpg";
  const DEFAULT_MODAL_TITLE = "Cisco Networking Academy — Computer Hardware Basics";
  const DEFAULT_MODAL_ALT =
    "Cisco Networking Academy Computer Hardware Basics Certificate awarded to Malak Mohamed Elsayed Tawfik Abdelmaqsoud";

  if (certModal && typeof certModal.showModal === "function") {
    certTriggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (certModalImg) {
          certModalImg.src = btn.getAttribute("data-modal-src") || DEFAULT_MODAL_SRC;
          certModalImg.alt = btn.getAttribute("data-modal-alt") || DEFAULT_MODAL_ALT;
        }
        if (certModalTitle) {
          certModalTitle.textContent =
            btn.getAttribute("data-modal-title") || DEFAULT_MODAL_TITLE;
        }
        certModal.showModal();
      });
    });

    if (certModalClose) {
      certModalClose.addEventListener("click", () => certModal.close());
    }

    certModal.addEventListener("click", (event) => {
      if (event.target === certModal) {
        certModal.close();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Dynamic Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
