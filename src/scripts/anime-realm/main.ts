import { fetchAnime, getFavs, isCompleted, toggleFav, type Anime } from "./data";
import { byId, esc, reducedMotion } from "./dom";
import { applyAmbientColor, fireConfetti, glitch, initTilt, onKonami, startSakura } from "./effects";
import { openLightbox } from "./lightbox";
import * as templates from "./templates";

// This gate is a bit of fun, not security: the data behind it is public.
const PASSPHRASE_HASH = "06c584c1f9d323956be1c1654901aecd4f39e732f21b89cc10059fa41a6453a7";

const cards = byId("cards");
const search = byId<HTMLInputElement>("search");
const sort = byId<HTMLSelectElement>("sort");
const detail = byId<HTMLDialogElement>("detail");
const theater = byId("theater");

let anime: Anime[] = [];
let current: Anime | undefined;
let activeGenre: string | null = null;
let favOnly = false;

// ── Gate ────────────────────────────────────────────────────────
byId("gate-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = byId<HTMLInputElement>("passphrase");
  const bytes = new TextEncoder().encode(input.value.trim());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");

  if (hash === PASSPHRASE_HASH) {
    byId("gate").remove();
    byId("world").hidden = false;
    byId("world-title").focus();
    await openWorld();
    return;
  }
  byId("gate-error").textContent = "Wrong passphrase. Try again.";
  input.classList.add("shake");
  input.addEventListener("animationend", () => input.classList.remove("shake"), { once: true });
  input.select();
});

// ── World ───────────────────────────────────────────────────────
async function openWorld() {
  cards.innerHTML = `<p class="note">Loading your anime world... 🌸</p>`;
  try {
    anime = await fetchAnime();
  } catch (error) {
    console.error(error);
    cards.innerHTML = `<p class="note">Failed to load. Check your connection and reload the page. 😢</p>`;
    return;
  }
  initCarousel();
  const featured = anime.findIndex((a) => a.featured);
  if (featured !== -1) byId("spotlight").innerHTML = templates.spotlight(anime[featured], featured);
  initToolbar();
  renderCards();
  renderNowWatching();
  renderQuote();
  startSakura();
}

function renderCards() {
  const query = search.value.toLowerCase().trim();
  const favs = getFavs();
  const list = anime.filter(
    (a) =>
      (!query || a.title.toLowerCase().includes(query) || a.genres.some((g) => g.toLowerCase().includes(query))) &&
      (!activeGenre || a.genres.includes(activeGenre)) &&
      (!favOnly || favs.includes(a.title)),
  );
  if (sort.value === "rating") list.sort((a, b) => b.rating - a.rating);
  if (sort.value === "az") list.sort((a, b) => a.title.localeCompare(b.title));
  if (sort.value === "za") list.sort((a, b) => b.title.localeCompare(a.title));

  byId("count").textContent = `(${list.length})`;
  cards.innerHTML = list.length
    ? list.map((a, i) => templates.card(a, anime.indexOf(a), i)).join("")
    : `<p class="note">No anime found. 🌸</p>`;
}

function initToolbar() {
  const genres = byId("genres");
  genres.innerHTML = [...new Set(anime.flatMap((a) => a.genres))]
    .sort()
    .map((g) => `<button type="button" aria-pressed="false" data-genre="${esc(g)}">${esc(g)}</button>`)
    .join("");
  genres.addEventListener("click", (event) => {
    const genre = (event.target as HTMLElement).dataset.genre;
    if (!genre) return;
    activeGenre = activeGenre === genre ? null : genre;
    genres.querySelectorAll<HTMLElement>("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.genre === activeGenre)));
    renderCards();
  });

  search.addEventListener("input", renderCards);
  sort.addEventListener("change", renderCards);
  const favFilter = byId("fav-filter");
  favFilter.addEventListener("click", () => {
    favOnly = !favOnly;
    favFilter.setAttribute("aria-pressed", String(favOnly));
    renderCards();
  });
  byId("random").addEventListener("click", () => openDetail(anime[Math.floor(Math.random() * anime.length)]));
  const view = byId("view");
  view.addEventListener("click", () => {
    view.setAttribute("aria-pressed", String(cards.classList.toggle("poster-wall")));
  });
}

function initCarousel() {
  const slides = anime.filter((a) => a.cover).slice(0, 10);
  if (!slides.length) return;
  const track = byId("track");
  const dots = byId("dots");
  track.innerHTML = slides.map((a, i) => templates.slide(a, anime.indexOf(a), i === 0)).join("");
  dots.innerHTML = slides
    .map((a, i) => `<button type="button" data-slide="${i}" aria-label="Show ${esc(a.title)}" ${i === 0 ? 'aria-current="true"' : ""}></button>`)
    .join("");

  let index = 0;
  const goTo = (next: number) => {
    index = (next + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    [...track.children].forEach((el, i) => el.toggleAttribute("inert", i !== index));
    [...dots.children].forEach((el, i) => (i === index ? el.setAttribute("aria-current", "true") : el.removeAttribute("aria-current")));
  };
  dots.addEventListener("click", (event) => {
    const target = (event.target as HTMLElement).dataset.slide;
    if (target !== undefined) goTo(Number(target));
  });

  // Hold still while someone is pointing at it, tabbing through it, or reading a dialog.
  const carousel = track.parentElement!;
  setInterval(() => {
    if (!reducedMotion() && !document.hidden && !detail.open && !carousel.matches(":hover, :focus-within")) goTo(index + 1);
  }, 4000);
}

function renderNowWatching() {
  const watching = anime.find((a) => a.status === "Watching");
  if (!watching) return;
  const bar = byId("now-watching");
  bar.querySelector("strong")!.textContent = watching.title;
  bar.hidden = false;
  bar.addEventListener("click", () => openDetail(watching));
}

function renderQuote() {
  const quotable = anime.filter((a) => a.quotes?.length);
  if (!quotable.length) return;
  const seed = [...new Date().toDateString()].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  const pick = quotable[seed % quotable.length];
  const quotes = pick.quotes!;
  const banner = byId("quote");
  banner.querySelector("blockquote")!.textContent = `“${quotes[Math.floor(Math.random() * quotes.length)]}”`;
  banner.querySelector("cite")!.textContent = `— ${pick.title}`;
  banner.querySelector("button")!.addEventListener("click", () => (banner.hidden = true));
  setTimeout(() => (banner.hidden = false), 1200);
}

// ── Detail ──────────────────────────────────────────────────────
function setTheater(active: boolean) {
  detail.classList.toggle("theater", active);
  theater.textContent = active ? "✕ Exit Theater" : "🎬 Theater Mode";
  byId("viewers").textContent = active ? `👥 ${1 + Math.floor(Math.random() * 12)} watching with you` : "";
}

function openDetail(entry: Anime) {
  current = entry;
  const title = byId("detail-title");
  const hero = byId("detail-hero");
  title.textContent = entry.title;
  hero.style.backgroundImage = entry.cover ? `url("${encodeURI(entry.cover)}")` : "";
  byId("detail-body").innerHTML = templates.detail(entry);
  setTheater(false);
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
  if (entry.cover) applyAmbientColor(detail, entry.cover);
  glitch(title);
  if (isCompleted(entry)) setTimeout(fireConfetti, 300);
}

byId("detail-back").addEventListener("click", () => detail.close());
theater.addEventListener("click", () => setTheater(!detail.classList.contains("theater")));
detail.addEventListener("scroll", () => {
  if (!reducedMotion()) byId("detail-hero").style.backgroundPositionY = `calc(25% + ${detail.scrollTop * 0.4}px)`;
});
detail.addEventListener("click", (event) => {
  const target = event.target as Element;
  const image = target.closest<HTMLElement>("[data-image]");
  if (image && current?.images) openLightbox(current.images, Number(image.dataset.image), current.title);
  const fav = target.closest<HTMLElement>("[data-fav]");
  if (fav) {
    const active = toggleFav(fav.dataset.fav!);
    fav.setAttribute("aria-pressed", String(active));
    fav.textContent = templates.favLabel(active);
    renderCards();
  }
});

// Anything in the world with data-open shows that anime's detail page.
byId("world").addEventListener("click", (event) => {
  const target = event.target as Element;
  const fav = target.closest<HTMLElement>("[data-fav]");
  if (fav) {
    fav.setAttribute("aria-pressed", String(toggleFav(fav.dataset.fav!)));
    if (favOnly) renderCards();
    return;
  }
  const opener = target.closest<HTMLElement>("[data-open]") ?? target.closest<HTMLElement>(".anime");
  if (opener) openDetail(anime[Number(opener.dataset.open ?? opener.dataset.index)]);
});

initTilt(cards);
onKonami(() => {
  if (byId("world").hidden) return;
  startSakura();
  fireConfetti();
});
