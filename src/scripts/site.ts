const root = document.documentElement;
const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

// The sky scene loads once the page is idle, so it never delays the content.
let turnSky: ((toSun: boolean) => void) | undefined;
const orbit = document.querySelector<HTMLElement>("[data-orbit]");
if (orbit) {
  const start = async () => (turnSky = (await import("./scene")).startScene(orbit));
  // The time limit matters: a busy computer may never report an idle moment.
  const load = () => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 200));
  if (document.readyState === "complete") load();
  else addEventListener("load", load);
}

// Theme: the header button and the sun/moon in the hero do the same thing.
const paintBrowser = () => themeColor?.setAttribute("content", root.dataset.theme === "light" ? "#7fc0ee" : "#0a0d22");
paintBrowser();
function toggleTheme() {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  turnSky?.(next === "light");
  paintBrowser();
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage can be blocked; the theme still changes for this visit.
  }
}

document.querySelectorAll("[data-theme-toggle]").forEach((button) => button.addEventListener("click", toggleTheme));

const header = document.querySelector<HTMLElement>("[data-header]");
const markScrolled = () => header?.toggleAttribute("data-scrolled", scrollY > 24);
addEventListener("scroll", markScrolled, { passive: true });
requestAnimationFrame(markScrolled);

if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const r = el.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width;
      const y = (event.clientY - r.top) / r.height;
      const lean = r.width > 700 ? 5 : 10;
      el.style.setProperty("--ry", `${((x - 0.5) * lean).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${((0.5 - y) * lean).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    });
  });
}

const motionToggle = document.querySelector<HTMLElement>("[data-motion-toggle]");
motionToggle?.addEventListener("click", () => {
  const paused = root.dataset.motion !== "paused";
  if (paused) root.dataset.motion = "paused";
  else delete root.dataset.motion;
  motionToggle.setAttribute("aria-pressed", String(paused));
});

// Close the mobile menu after a link inside it is chosen.
const menu = document.getElementById("menu");
menu?.addEventListener("click", (event) => {
  if ((event.target as Element).closest("a")) menu.hidePopover();
});

// Mark the section currently in view in the main navigation.
const navLinks = document.querySelectorAll<HTMLAnchorElement>("[data-nav]");
const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      const link = [...navLinks].find((a) => a.dataset.nav === target.id);
      if (isIntersecting) link?.setAttribute("aria-current", "true");
      else link?.removeAttribute("aria-current");
    }
  },
  { rootMargin: "-40% 0px -60% 0px" },
);
document.querySelectorAll("section[id]").forEach((section) => observer.observe(section));

// mailto: links only understand subject and body, so the sender's name and
// email are written into the message rather than being silently dropped.
const form = document.querySelector<HTMLFormElement>("[data-contact-form]");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name")).trim();
  const email = String(data.get("email")).trim();
  const subject = `Portfolio message from ${name}`;
  const body = `${String(data.get("body")).trim()}\n\n${name}\n${email}`.replace(/\r?\n/g, "\r\n");
  location.href = `${form.getAttribute("action")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});
