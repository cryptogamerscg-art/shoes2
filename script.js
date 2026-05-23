const header = document.querySelector("[data-header]");
const stickyBuy = document.querySelector("[data-sticky-buy]");
const form = document.querySelector("[data-order-form]");
const note = document.querySelector("[data-form-note]");
const screens = Array.from(document.querySelectorAll(".screen"));
const pageRailLinks = Array.from(document.querySelectorAll("[data-page-rail] a"));
const heroVideo = document.querySelector("[data-hero-video]");

const updatePageRail = () => {
  if (!pageRailLinks.length || !screens.length) return;

  const viewportCenter = window.innerHeight / 2;
  const activeScreen = screens.reduce((closest, screen) => {
    const rect = screen.getBoundingClientRect();
    const distance = Math.abs(rect.top + rect.height / 2 - viewportCenter);
    return !closest || distance < closest.distance ? { screen, distance } : closest;
  }, null)?.screen;

  const activeHref = activeScreen?.id ? `#${activeScreen.id}` : "#top";

  pageRailLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === activeHref;
    link.classList.toggle("is-active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

const updateChrome = () => {
  header?.classList.toggle("is-light", window.scrollY > window.innerHeight * 0.8);
  updatePageRail();

  if (!stickyBuy) return;
  const order = document.querySelector("#order");
  const rect = order?.getBoundingClientRect();
  const orderVisible = rect ? rect.top < window.innerHeight * 0.78 && rect.bottom > 120 : false;
  const show = window.scrollY > window.innerHeight * 1.85 && !orderVisible;
  stickyBuy.classList.toggle("is-hidden", !show);
};

window.addEventListener("scroll", updateChrome, { passive: true });
updateChrome();

const setupHeroVideo = () => {
  if (!heroVideo) return;

  const playHeroVideo = async () => {
    heroVideo.muted = true;

    try {
      await heroVideo.play();
    } catch {
      // Muted autoplay is allowed on modern mobile browsers; this keeps a quiet retry path.
    }
  };

  heroVideo.addEventListener(
    "canplay",
    () => {
      if (heroVideo.paused) {
        playHeroVideo();
      }
    },
    { once: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      playHeroVideo();
    }
  });

  playHeroVideo();
};

setupHeroVideo();

window.addEventListener("load", () => {
  const screen = new URLSearchParams(window.location.search).get("screen");
  const selector = window.location.hash || (screen ? `#${screen}` : "");
  if (!selector) return;
  const target = document.querySelector(selector);
  target?.scrollIntoView({ block: "start" });
});

form?.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const phone = String(data.get("phone") || "").replace(/[^\d+]/g, "");

  note?.classList.remove("is-success", "is-error");

  if (name.length < 2 || phone.length < 10) {
    if (note) {
      note.textContent = "Заповніть ім'я та коректний номер телефону.";
      note.classList.add("is-error");
    }
    return;
  }

  if (note) {
    note.textContent = `Заявку прийнято: ${data.get("color")}, розмір ${data.get("size")}. Менеджер зв'яжеться для підтвердження.`;
    note.classList.add("is-success");
  }

  form.reset();
});
