// Tells the CSS that JavaScript is running
document.documentElement.classList.add("js");

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-link");
const indicator = document.querySelector(".nav-indicator");
const sections = document.querySelectorAll("main section");
const backToTop = document.querySelector(".back-to-top");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const scrollStyle = reduceMotion ? "auto" : "smooth";

/* ---------- 1. Mobile menu ---------- */
function setMenu(open) {
  navMenu.classList.toggle("open", open);
  header.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuToggle.addEventListener("click", () => setMenu(!navMenu.classList.contains("open")));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

/* ---------- 2. Smooth scrolling ---------- */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    setMenu(false);
    target.scrollIntoView({ behavior: scrollStyle });
  });
});

/* ---------- 3. Active link, sliding indicator, header ---------- */
// Sections without their own menu link highlight the nearest one
const navAlias = { leadership: "achievements", profiles: "achievements" };

function moveIndicator(link) {
  indicator.style.width = link.offsetWidth + "px";
  indicator.style.translate = link.parentElement.offsetLeft + "px 0";
}

function onScroll() {
  let current = "home";
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = section.id;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = "contact";
  current = navAlias[current] || current;

  navLinks.forEach((link) => {
    const active = link.getAttribute("href") === "#" + current;
    link.classList.toggle("active", active);
    if (active) moveIndicator(link);
  });

  header.classList.toggle("scrolled", window.scrollY > 30);
  backToTop.classList.toggle("show", window.scrollY > 600);
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
document.fonts.ready.then(onScroll);
onScroll();

backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: scrollStyle }));

/* ---------- 4. Scroll reveal (sections, skills, timelines) ---------- */
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

/* ---------- 5. Show / hide project features ---------- */
document.querySelectorAll(".details-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const open = panel.classList.toggle("open");
    button.setAttribute("aria-expanded", String(open));
    button.textContent = open ? "Hide key features" : "Show key features";
  });
});

/* ---------- 6. 3D tilt and cursor effect (mouse only) ---------- */
if (hasMouse && !reduceMotion) {
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.style.transform = `rotateX(${-y * 3}deg) rotateY(${x * 3}deg)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  const blob = document.querySelector(".cursor-blob");
  let mouseX = 0, mouseY = 0, blobX = 0, blobY = 0, running = false;

  function follow() {
    blobX += (mouseX - blobX) * 0.18;
    blobY += (mouseY - blobY) * 0.18;
    blob.style.transform = `translate(${blobX}px, ${blobY}px)`;
    // Stop the loop once the blob has caught up, to save battery
    running = Math.abs(mouseX - blobX) + Math.abs(mouseY - blobY) > 0.5;
    if (running) requestAnimationFrame(follow);
  }

  window.addEventListener("pointermove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    blob.classList.add("on");
    if (!running) {
      running = true;
      requestAnimationFrame(follow);
    }
  });
  document.documentElement.addEventListener("pointerleave", () => blob.classList.remove("on"));
}

/* ---------- 7. Contact form validation ---------- */
// No server: a valid form opens an email draft. To receive messages directly,
// use a form service (for example Formspree) or your own backend.
const form = document.getElementById("contact-form");
const statusText = document.getElementById("form-status");

const rules = {
  name: (v) => (v.length >= 2 ? "" : "Please enter your name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Please enter a valid email address."),
  subject: (v) => (v.length >= 3 ? "" : "Please enter a subject."),
  message: (v) => (v.length >= 10 ? "" : "Please write at least 10 characters.")
};

const valueOf = (id) => document.getElementById(id).value.trim();

function validateField(id) {
  const message = rules[id](valueOf(id));
  document.getElementById(id + "-error").textContent = message;
  document.getElementById(id).setAttribute("aria-invalid", String(message !== ""));
  return message === "";
}

Object.keys(rules).forEach((id) => {
  const field = document.getElementById(id);
  field.addEventListener("input", () => {
    statusText.textContent = "";
    if (field.getAttribute("aria-invalid") === "true") validateField(id);
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const results = Object.keys(rules).map(validateField);
  if (results.includes(false)) {
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }
  const body = `${valueOf("message")}\n\nFrom: ${valueOf("name")} (${valueOf("email")})`;
  window.location.href = "mailto:mohanae1901@gmail.com?subject=" +
    encodeURIComponent(valueOf("subject")) + "&body=" + encodeURIComponent(body);
  statusText.textContent = "Opening your email app. If nothing happens, email mohanae1901@gmail.com directly.";
});

/* ---------- 8. Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
