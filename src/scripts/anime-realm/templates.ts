import { isFav, statusClass, type Anime } from "./data";
import { esc } from "./dom";

export const genreList = (genres: string[]) =>
  `<ul class="genre-list">${genres.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>`;

const stars = (rating: number) => {
  const full = Math.max(0, Math.min(5, Math.round(rating)));
  return `<p class="rating" role="img" aria-label="Rated ${esc(rating)} out of 5"><span>${"★".repeat(full)}${"☆".repeat(5 - full)}</span> ${esc(rating)}</p>`;
};

const statusBadge = (status?: string) =>
  status ? `<span class="status ${statusClass(status)}">${esc(status)}</span>` : "";

function progress(anime: Anime, label: string) {
  const total = Number(anime.total);
  if (anime.watched == null || !total) return "";
  const percent = Math.min(100, Math.round((anime.watched / total) * 100));
  return `<div class="progress"><div><i style="width:${percent}%"></i></div><span>${esc(anime.watched)} / ${total} ${label}</span></div>`;
}

export const card = (anime: Anime, index: number, position: number) => `
  <article class="anime" data-index="${index}" style="--i:${Math.min(position, 20)}">
    <div class="cover">
      ${anime.cover ? `<img src="${esc(anime.cover)}" alt="" loading="lazy" width="200" height="300" />` : ""}
      ${statusBadge(anime.status)}
    </div>
    <div class="anime-body">
      <h3><button type="button" data-open="${index}">${esc(anime.title)}</button></h3>
      ${stars(anime.rating)}
      ${progress(anime, "eps")}
      ${genreList(anime.genres)}
    </div>
    <button class="fav" type="button" data-fav="${esc(anime.title)}" aria-pressed="${isFav(anime.title)}" aria-label="Favourite ${esc(anime.title)}">❤</button>
  </article>`;

export const slide = (anime: Anime, index: number, first: boolean) => `
  <button class="slide" type="button" data-open="${index}" ${first ? "" : "inert"}>
    <img src="${esc(anime.cover)}" alt="" ${first ? "" : 'loading="lazy"'} />
    <span class="slide-title">${esc(anime.title)}</span>
    <span class="slide-genres">${esc(anime.genres.join(", "))}</span>
  </button>`;

export const spotlight = (anime: Anime, index: number) => `
  <div class="spotlight">
    ${anime.cover ? `<img src="${esc(anime.cover)}" alt="" loading="lazy" />` : ""}
    <div>
      <p class="label">✨ Anime of the Month</p>
      <h2>${esc(anime.title)}</h2>
      ${genreList(anime.genres)}
      <p>${esc(anime.description)}</p>
      <button class="btn btn-primary" type="button" data-open="${index}">Explore →</button>
    </div>
  </div>`;

export const favLabel = (active: boolean) => `❤ ${active ? "Favourited" : "Favourite"}`;

export function detail(anime: Anime) {
  const images = anime.images ?? [];
  const fav = isFav(anime.title);
  const gallery = images.length
    ? `<h3>Gallery</h3><div class="masonry">${images
        .map((src, i) => {
          const shape = i % 5 === 0 ? "tall" : i % 3 === 0 ? "wide" : "";
          return `<button class="${shape}" type="button" data-image="${i}"><img src="${esc(src)}" alt="${esc(anime.title)}, image ${i + 1}" loading="lazy" /></button>`;
        })
        .join("")}</div>`
    : `<p class="note">No gallery images yet.</p>`;

  return `
    <div class="detail-meta">
      <div class="detail-top">
        ${stars(anime.rating)}
        ${statusBadge(anime.status)}
        <button class="tool wide" type="button" data-fav="${esc(anime.title)}" aria-pressed="${fav}">${favLabel(fav)}</button>
      </div>
      ${genreList(anime.genres)}
      ${progress(anime, "episodes watched")}
      ${anime.description ? `<p>${esc(anime.description)}</p>` : ""}
      ${anime.myReview ? `<figure><figcaption>My Take</figcaption><blockquote>${esc(anime.myReview)}</blockquote></figure>` : ""}
    </div>
    <div class="gallery">${gallery}</div>`;
}
