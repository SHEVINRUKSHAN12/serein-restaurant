const header = document.querySelector("#site-header");
const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const modal = document.querySelector(".modal-backdrop");
const bookingModal = document.querySelector(".booking-modal");
const bookingForm = document.querySelector(".booking-form");
const bookingSuccess = document.querySelector(".booking-success");
const firstInput = bookingForm.querySelector("input");
const hero = document.querySelector(".hero");
const heroImage = document.querySelector(".hero-image");
const heroContent = document.querySelector(".hero-content");
const parallaxImages = document.querySelectorAll(
  ".story-visual img, .experience-image > img, .reservation-cta > img",
);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 40);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

let scrollFrame;
const updateScrollMotion = () => {
  scrollFrame = null;
  if (reduceMotion.matches) return;

  const heroProgress = Math.min(Math.max(window.scrollY / hero.offsetHeight, 0), 1);
  heroContent.style.transform = `translate3d(0, ${heroProgress * -72}px, 0)`;
  heroContent.style.opacity = String(Math.max(1 - heroProgress * 1.3, 0));
  heroImage.style.transform = `translate3d(0, ${heroProgress * 32}px, 0) scale(${1 + heroProgress * 0.045})`;

  parallaxImages.forEach((image) => {
    const rect = image.parentElement.getBoundingClientRect();
    const viewportProgress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
    const offset = Math.max(-18, Math.min(18, viewportProgress * -18));
    image.style.setProperty("--parallax-y", offset.toFixed(2));
  });
};

const requestScrollMotion = () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(updateScrollMotion);
};

updateScrollMotion();
window.addEventListener("scroll", requestScrollMotion, { passive: true });
window.addEventListener("resize", requestScrollMotion, { passive: true });

const closeMenu = () => {
  document.body.classList.remove("menu-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  mobileMenu.setAttribute("aria-hidden", "true");
};

menuToggle.addEventListener("click", () => {
  const opening = !document.body.classList.contains("menu-open");
  document.body.classList.toggle("menu-open", opening);
  menuToggle.setAttribute("aria-expanded", String(opening));
  menuToggle.setAttribute("aria-label", opening ? "Close navigation" : "Open navigation");
  mobileMenu.setAttribute("aria-hidden", String(!opening));
});

mobileMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

const openBooking = () => {
  closeMenu();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  window.setTimeout(() => firstInput.focus(), 350);
};

const closeBooking = () => {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  window.setTimeout(() => {
    bookingForm.hidden = false;
    bookingSuccess.classList.remove("show");
  }, 350);
};

document.querySelectorAll("[data-open-booking]").forEach((button) => button.addEventListener("click", openBooking));
document.querySelector(".modal-close").addEventListener("click", closeBooking);
document.querySelector(".modal-done").addEventListener("click", closeBooking);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeBooking();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (modal.classList.contains("open")) closeBooking();
    else closeMenu();
  }
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  bookingForm.hidden = true;
  bookingSuccess.classList.add("show");
});

const dateInput = bookingForm.querySelector('input[type="date"]');
const today = new Date();
const offset = today.getTimezoneOffset();
dateInput.min = new Date(today.getTime() - offset * 60_000).toISOString().split("T")[0];

const filters = document.querySelectorAll(".filter");
const dishes = document.querySelectorAll(".dish-card");
filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    filters.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });
    filter.classList.add("active");
    filter.setAttribute("aria-selected", "true");
    const category = filter.dataset.filter;
    dishes.forEach((dish) => {
      const matches = category === "all" || dish.dataset.category === category;
      dish.classList.toggle("filtered-out", !matches);
    });
  });
});

const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px" },
  );
  reveals.forEach((element) => observer.observe(element));

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("section-in-view", entry.isIntersecting);
      });
    },
    { threshold: 0.32 },
  );
  document.querySelectorAll("main > section").forEach((section) => sectionObserver.observe(section));
} else {
  reveals.forEach((element) => element.classList.add("visible"));
  document.querySelectorAll("main > section").forEach((section) => section.classList.add("section-in-view"));
}

bookingModal.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const focusable = bookingModal.querySelectorAll(
    'button:not([hidden]), input:not([hidden]), select:not([hidden]), textarea:not([hidden]), a[href]',
  );
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
