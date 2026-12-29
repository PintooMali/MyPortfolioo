import { byId } from "./dom";

const dialog = byId<HTMLDialogElement>("lightbox");
const img = byId<HTMLImageElement>("lightbox-img");
const count = byId("lightbox-count");

let images: string[] = [];
let index = 0;
let title = "";

function show(next: number) {
  index = (next + images.length) % images.length;
  img.src = images[index];
  img.alt = `${title}, image ${index + 1}`;
  count.textContent = `${index + 1} / ${images.length}`;
}

export function openLightbox(list: string[], start: number, name: string) {
  images = list;
  title = name;
  show(start);
  dialog.showModal();
}

dialog.querySelector(".lb-close")?.addEventListener("click", () => dialog.close());
dialog.querySelector(".lb-prev")?.addEventListener("click", () => show(index - 1));
dialog.querySelector(".lb-next")?.addEventListener("click", () => show(index + 1));
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") show(index + 1);
  if (event.key === "ArrowLeft") show(index - 1);
});
