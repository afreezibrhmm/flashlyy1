document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Brief Studio Intro Curtain
  const introCurtain = document.getElementById("introCurtain");
  if (introCurtain) {
    setTimeout(() => {
      introCurtain.classList.add("done");
    }, 520);
  }

  // Subtle Hero Pointer Parallax
  const hero = document.getElementById("hero");
  const heroCrest = document.querySelector(".hero-crest");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hero && heroCrest && !prefersReduced) {
    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroCrest.style.transform = `translate(${x * 14}px, ${y * 10}px)`;
    });
    hero.addEventListener("mouseleave", () => {
      heroCrest.style.transform = "";
    });
  }

  // Scroll Progress & Sticky Header Shadow
  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.querySelector(".site-header");

  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
    if (siteHeader) siteHeader.classList.toggle("scrolled", scrollTop > 16);
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // Scroll Reveal Observer + Viewport Fallback
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const revealInViewport = () => {
    const triggerBottom = window.innerHeight + 100;
    revealEls.forEach((el) => {
      if (!el.classList.contains("in-view")) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerBottom) {
          el.classList.add("in-view");
        }
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 100px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  window.addEventListener("scroll", revealInViewport, { passive: true });
  revealInViewport();

  // Mobile Menu
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Package & Exposure Quick-Select
  const packageSelect = document.getElementById("packageSelect");
  const exposureSelect = document.getElementById("exposureSelect");
  const bookingSection = document.getElementById("booking");

  document.querySelectorAll(".select-pkg").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pkg = btn.getAttribute("data-package");
      if (packageSelect && pkg) packageSelect.value = pkg;
      bookingSection?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll(".select-exposure").forEach((btn) => {
    btn.addEventListener("click", () => {
      const exp = btn.getAttribute("data-exposure");
      if (exposureSelect && exp) exposureSelect.value = exp;
      bookingSection?.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Gallery Filters
  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.getAttribute("data-filter");

      galleryItems.forEach((item) => {
        const category = item.getAttribute("data-category");
        const show = filter === "all" || category === filter;
        item.classList.toggle("hidden", !show);
        if (show) item.classList.add("in-view");
      });
    });
  });

  // Lightbox with Prev/Next Navigation
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  let activeIndex = 0;

  const getVisibleItems = () => galleryItems.filter((item) => !item.classList.contains("hidden"));

  const showLightboxAt = (index) => {
    const visible = getVisibleItems();
    if (!visible.length || !lightbox || !lightboxImg) return;
    activeIndex = (index + visible.length) % visible.length;
    const item = visible[activeIndex];
    const img = item.querySelector("img");
    const caption = item.querySelector("figcaption span");
    if (!img) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    if (lightboxCaption) lightboxCaption.textContent = caption?.textContent || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  };

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      const visible = getVisibleItems();
      const idx = visible.indexOf(item);
      showLightboxAt(idx >= 0 ? idx : 0);
    });
  });

  lightboxPrev?.addEventListener("click", () => showLightboxAt(activeIndex - 1));
  lightboxNext?.addEventListener("click", () => showLightboxAt(activeIndex + 1));
  lightboxClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox?.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showLightboxAt(activeIndex - 1);
    if (e.key === "ArrowRight") showLightboxAt(activeIndex + 1);
  });

  // Booking Form -> Send to WhatsApp 7975394745
  const WHATSAPP_NUMBER = "917975394745";
  const bookingForm = document.getElementById("bookingForm");
  const formStatus = document.getElementById("formStatus");

  bookingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(bookingForm);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const pkg = String(data.get("package") || "").trim();
    const exposure = String(data.get("exposure") || "").trim();
    const date = String(data.get("date") || "").trim();
    const location = String(data.get("location") || "").trim() || "Not specified";

    const message = [
      "Hi Flashlyy! I'd like to book a shoot:",
      `• Name: ${name}`,
      `• Phone: ${phone}`,
      `• Ceremony / Package: ${pkg}`,
      `• Exposure: ${exposure}`,
      `• Event Date: ${date}`,
      `• Location: ${location}`,
    ].join("\n");

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");

    if (formStatus) {
      formStatus.textContent = "Opening WhatsApp... ";
      const fallbackLink = document.createElement("a");
      fallbackLink.href = waUrl;
      fallbackLink.target = "_blank";
      fallbackLink.rel = "noopener noreferrer";
      fallbackLink.textContent = "Click here if WhatsApp didn't open.";
      formStatus.appendChild(fallbackLink);
    }
    bookingForm.reset();
  });
});
