const PHONE_E164 = "+918187838927";
const PHONE_DISPLAY = "+91 81878 38927";
const PHONE_SECONDARY_E164 = "+919553931432";
const PHONE_SECONDARY_DISPLAY = "+91 95539 31432";
const WA_NUMBER = "918187838927";

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll(".site-nav a");

function closeMobileNav() {
  if (!siteNav || !navToggle) return;
  siteNav.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
}

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => closeMobileNav());
  });
}

/* Smooth scrolling with sticky-header offset */
function scrollToTarget(targetEl) {
  if (!targetEl) return;
  const header = document.querySelector(".site-header");
  const headerOffset = header ? header.offsetHeight : 0;
  const rect = targetEl.getBoundingClientRect();
  const y = window.pageYOffset + rect.top - headerOffset - 10;
  window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
}

document.addEventListener("click", (event) => {
  const anchor = event.target.closest('a[href^="#"]');
  if (!anchor) return;

  const href = anchor.getAttribute("href");
  if (!href || href.length < 2) return;

  // Sticky header can make "#top" offsets unreliable; always force true top.
  if (href === "#top") {
    event.preventDefault();
    closeMobileNav();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const target = document.querySelector(href);
  if (!target) return;

  event.preventDefault();
  closeMobileNav();
  scrollToTarget(target);
});

/* Ripple effect */
document.addEventListener("click", (event) => {
  const rippleEl = event.target.closest("[data-ripple]");
  if (!rippleEl) return;

  const rect = rippleEl.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  ripple.style.width = "14px";
  ripple.style.height = "14px";

  // Ensure we always have a positioning context.
  rippleEl.style.position = "relative";
  rippleEl.appendChild(ripple);

  window.setTimeout(() => ripple.remove(), 700);
});

/* AOS-like scroll reveal */
function initScrollReveal() {
  const animateEls = document.querySelectorAll("[data-animate]");
  if (!("IntersectionObserver" in window) || animateEls.length === 0) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = el.getAttribute("data-animate-delay");
        if (delay) el.style.animationDelay = `${delay}ms`;
        el.classList.add("aos-animate");
        io.unobserve(el);
      });
    },
    { threshold: 0.15 }
  );

  animateEls.forEach((el) => io.observe(el));
}

initScrollReveal();

/* Typing text animation */
function initTyping() {
  const typingText = document.getElementById("typingText");
  if (!typingText) return;

  const strings = [
    "Electrical • AC • Plumbing…",
    "Tiles • Drilling • CCTV…",
    "Painting • Interior • AMC…",
    "RO water service & sales…",
  ];

  let idx = 0;
  let charIdx = 0;
  let deleting = false;

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    typingText.textContent = strings[0];
    return;
  }

  function tick() {
    const current = strings[idx];

    if (!deleting) {
      charIdx += 1;
      typingText.textContent = current.slice(0, charIdx);
      if (charIdx >= current.length) {
        deleting = true;
        window.setTimeout(tick, 900);
        return;
      }
      window.setTimeout(tick, 65);
    } else {
      charIdx -= 1;
      typingText.textContent = current.slice(0, Math.max(0, charIdx));
      if (charIdx <= 0) {
        deleting = false;
        idx = (idx + 1) % strings.length;
        window.setTimeout(tick, 220);
        return;
      }
      window.setTimeout(tick, 45);
    }
  }

  tick();
}

initTyping();

/* Floating WhatsApp pulse */
document
  .querySelectorAll(".floating-btn.floating-whatsapp")
  .forEach((btn) => btn.classList.add("floating-btn--pulse"));

/* Card tilt effect (optional premium touch) */
function initTilt() {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  const tiltEls = document.querySelectorAll(".tilt");
  tiltEls.forEach((el) => {
    let raf = 0;
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width; // 0..1
      const py = (e.clientY - rect.top) / rect.height; // 0..1
      const ry = (px - 0.5) * 10; // -5..5
      const rx = (0.5 - py) * 10; // -5..5

      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--rx", `${rx}deg`);
        el.style.setProperty("--ry", `${ry}deg`);
      });
    });

    el.addEventListener("mouseleave", () => {
      el.style.setProperty("--rx", `0deg`);
      el.style.setProperty("--ry", `0deg`);
    });
  });
}

initTilt();

/* Testimonials slider */
function initTestimonialsSlider() {
  const slider = document.querySelector('[data-slider="testimonials"]');
  if (!slider) return;

  const track = slider.querySelector("[data-slider-track]");
  if (!track) return;

  const slides = Array.from(track.children);
  if (slides.length <= 1) return;

  const prevBtn = slider.querySelector("[data-slider-prev]");
  const nextBtn = slider.querySelector("[data-slider-next]");
  const dotsContainer = slider.querySelector("[data-slider-dots]");

  let index = 0;
  let autoplay = null;

  function setIndex(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    track.style.transform = `translateX(${-index * 100}%)`;
    if (dotsContainer) {
      const dots = Array.from(dotsContainer.querySelectorAll(".slider-dot"));
      dots.forEach((d, i) => d.classList.toggle("is-active", i === index));
    }
  }

  function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = "";
    slides.forEach((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "slider-dot";
      b.setAttribute("aria-label", `Go to testimonial ${i + 1}`);
      b.addEventListener("click", () => setIndex(i));
      dotsContainer.appendChild(b);
    });
    setIndex(index);
  }

  if (dotsContainer) buildDots();

  if (prevBtn) prevBtn.addEventListener("click", () => setIndex(index - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => setIndex(index + 1));

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced) {
    autoplay = window.setInterval(() => setIndex(index + 1), 6500);
    slider.addEventListener("mouseenter", () => {
      if (autoplay) window.clearInterval(autoplay);
      autoplay = null;
    });
    slider.addEventListener("mouseleave", () => {
      if (!autoplay) autoplay = window.setInterval(() => setIndex(index + 1), 6500);
    });
  }
}

initTestimonialsSlider();

/* FAQ accordion */
function initAccordion() {
  const accordion = document.querySelectorAll("[data-accordion]");
  if (accordion.length === 0) return;

  accordion.forEach((wrap) => {
    const items = wrap.querySelectorAll("[data-acc-item]");
    items.forEach((item) => {
      const trigger = item.querySelector(".accordion-trigger");
      const panel = item.querySelector(".accordion-panel");
      if (!trigger || !panel) return;

      // Start collapsed
      item.dataset.open = String(item.dataset.open === "true");
      trigger.setAttribute("aria-expanded", item.dataset.open === "true" ? "true" : "false");

      trigger.addEventListener("click", () => {
        const isOpen = item.dataset.open === "true";
        // Close others for a cleaner conversion UX.
        items.forEach((other) => {
          if (other === item) return;
          other.dataset.open = "false";
          const otherTrigger = other.querySelector(".accordion-trigger");
          const otherPanel = other.querySelector(".accordion-panel");
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
          if (otherPanel) otherPanel.style.maxHeight = "0px";
        });

        item.dataset.open = String(!isOpen);
        trigger.setAttribute("aria-expanded", String(!isOpen));

        if (!isOpen) {
          panel.style.maxHeight = `${panel.scrollHeight}px`;
        } else {
          panel.style.maxHeight = "0px";
        }
      });
    });
  });
}

initAccordion();

/* Form validation + WhatsApp handoff */
function validateForm(form) {
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const phone = String(data.get("phone") || "").trim();
  const service = String(data.get("service") || "").trim();
  const location = String(data.get("location") || "").trim();
  const time = String(data.get("time") || "").trim();

  const errors = [];
  const phoneDigits = phone.replace(/\D/g, "");

  if (name.length < 2) errors.push("Please enter your name.");
  if (phoneDigits.length < 10 || phoneDigits.length > 15)
    errors.push("Please enter a valid phone number.");
  if (!service) errors.push("Please select a service.");
  if (location.length < 3) errors.push("Please enter your location.");
  if (time.length < 2) errors.push("Please enter a preferred time.");

  return { ok: errors.length === 0, errors, fields: { name, phoneDigits, phone, service, location, time } };
}

function markInvalid(el, isInvalid) {
  if (!el) return;
  el.classList.toggle("is-invalid", Boolean(isInvalid));
}

function initServiceForm() {
  const serviceForm = document.getElementById("serviceForm");
  const formMessage = document.getElementById("formMessage");
  const submitBtn = document.getElementById("submitRequest");
  const whatsappBtn = document.getElementById("whatsappSubmit");
  if (!serviceForm || !formMessage) return;

  function setMessage(msg) {
    formMessage.textContent = msg || "";
  }

  function setLoading(isLoading) {
    if (!submitBtn) return;
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
  }

  function clearInvalid() {
    ["name", "phone", "service", "location", "time"].forEach((id) => {
      markInvalid(document.getElementById(id), false);
    });
  }

  function applyInvalid(errors) {
    // Minimal UX: mark obvious fields invalid.
    const data = new FormData(serviceForm);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const service = String(data.get("service") || "").trim();
    const location = String(data.get("location") || "").trim();
    const time = String(data.get("time") || "").trim();
    const phoneDigits = phone.replace(/\D/g, "");

    markInvalid(document.getElementById("name"), !(name.length >= 2));
    markInvalid(document.getElementById("phone"), !(phoneDigits.length >= 10 && phoneDigits.length <= 15));
    markInvalid(document.getElementById("service"), !service);
    markInvalid(document.getElementById("location"), !(location.length >= 3));
    markInvalid(document.getElementById("time"), !(time.length >= 2));

    setMessage(errors[0] || "Please check the form fields.");
  }

  function buildWhatsAppText(fields) {
    const { name, phoneDigits, service, location, time } = fields;
    return [
      `Hi Sri Medhaswi All Works and Services,`,
      `I want to book a ${service} service.`,
      `Name: ${name}`,
      `Phone: ${phoneDigits}`,
      `Location: ${location}`,
      `Preferred time: ${time}`,
    ].join("\n");
  }

  function openWhatsApp(fields) {
    const text = buildWhatsAppText(fields);
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // Convert service-card clicks into form prefill.
  document.querySelectorAll("[data-book-service]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const serviceName = link.getAttribute("data-book-service");
      if (!serviceName) return;

      const select = document.getElementById("service");
      if (select) select.value = serviceName;

      const target = document.getElementById("request-service");
      e.preventDefault();
      scrollToTarget(target);
      closeMobileNav();
      const nameField = document.getElementById("name");
      if (nameField) nameField.focus({ preventScroll: true });
    });
  });

  serviceForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearInvalid();

    const result = validateForm(serviceForm);
    if (!result.ok) {
      applyInvalid(result.errors);
      return;
    }

    setLoading(true);

    // No backend: open WhatsApp with the filled request details.
    window.setTimeout(() => {
      setLoading(false);
      setMessage(
        "Thank you! Request received. We opened WhatsApp with your booking details—please send it to confirm."
      );
      openWhatsApp(result.fields);
      serviceForm.reset();
    }, 450);
  });

  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", () => {
      clearInvalid();

      const result = validateForm(serviceForm);
      if (!result.ok) {
        applyInvalid(result.errors);
        return;
      }

      openWhatsApp(result.fields);
    });
  }
}

initServiceForm();

/* Scroll progress indicator */
function initScrollProgress() {
  const bar = document.querySelector(".scroll-progress");
  if (!bar) return;

  function update() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  }

  window.addEventListener("scroll", update, { passive: true });
  update();
}

initScrollProgress();

/* Hide page loader after load */
function initPageLoader() {
  const loader = document.getElementById("pageLoader");
  if (!loader) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hideDelay = prefersReduced ? 200 : 650;

  window.addEventListener("load", () => {
    window.setTimeout(() => loader.classList.add("is-hidden"), hideDelay);
  });
}

initPageLoader();

/* Hide floating buttons when footer is visible */
function initFloatingButtonsVisibility() {
  const floatingButtons = document.querySelectorAll(".floating-btn");
  const footer = document.querySelector(".site-footer");
  if (floatingButtons.length === 0 || !footer) return;

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const hide = entry.isIntersecting;
        floatingButtons.forEach((btn) => btn.classList.toggle("is-hidden", hide));
      });
    },
    { threshold: 0.1 }
  );

  observer.observe(footer);
}

initFloatingButtonsVisibility();
