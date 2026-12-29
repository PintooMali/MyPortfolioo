import { byId, reducedMotion } from "./dom";

let petalsRunning = false;

export function startSakura() {
  if (petalsRunning || reducedMotion()) return;
  petalsRunning = true;
  const container = byId("petals");

  const interval = setInterval(() => {
    const petal = document.createElement("i");
    petal.style.cssText = `
      left:${Math.random() * 100}%;
      width:${8 + Math.random() * 10}px;
      height:${8 + Math.random() * 10}px;
      animation-duration:${4 + Math.random() * 5}s;
      animation-delay:${Math.random() * 3}s`;
    petal.addEventListener("animationend", () => petal.remove());
    container.append(petal);
  }, 180);

  setTimeout(() => {
    clearInterval(interval);
    petalsRunning = false;
  }, 8000);
}

let confettiFrame = 0;

export function fireConfetti() {
  if (reducedMotion()) return;
  const canvas = byId<HTMLCanvasElement>("confetti");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  cancelAnimationFrame(confettiFrame);
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  // Re-opening the popover puts it above whichever dialog opened last.
  if (canvas.matches(":popover-open")) canvas.hidePopover();
  canvas.showPopover();

  const colors = ["#ffac33", "#ffb7c5", "#ff85a1", "#b9e0f8", "#f7ecd0"];
  const pieces = Array.from({ length: 120 }, (_, i) => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    r: 4 + Math.random() * 6,
    speed: 2 + Math.random() * 3,
    color: colors[i % colors.length],
    angle: 0,
  }));
  const start = performance.now();

  const draw = (now: number) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.angle += 0.05;
      p.y += p.speed;
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(p.angle) * 12, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    if (now - start < 4000 && pieces.some((p) => p.y < canvas.height)) confettiFrame = requestAnimationFrame(draw);
    else canvas.hidePopover();
  };
  confettiFrame = requestAnimationFrame(draw);
}

/** Tints an element with the average colour of an image. */
export function applyAmbientColor(target: HTMLElement, src: string) {
  target.style.removeProperty("--ambient");
  target.dataset.ambientSrc = src;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    if (target.dataset.ambientSrc !== src) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    target.style.setProperty("--ambient", `rgb(${r} ${g} ${b})`);
  };
  img.src = src;
}

export function glitch(el: HTMLElement) {
  el.dataset.text = el.textContent ?? "";
  el.classList.remove("glitch");
  void el.offsetWidth; // Forces a reflow so the animation restarts.
  el.classList.add("glitch");
}

/** 3D tilt for cards, delegated so it survives re-rendering the grid. */
export function initTilt(container: HTMLElement) {
  if (!matchMedia("(hover: hover)").matches || reducedMotion()) return;
  container.addEventListener("pointermove", (event) => {
    const card = (event.target as Element).closest<HTMLElement>(".anime");
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = ((event.clientX - r.left) / r.width - 0.5) * 14;
    const y = ((event.clientY - r.top) / r.height - 0.5) * -14;
    card.style.transform = `perspective(600px) rotateY(${x}deg) rotateX(${y}deg)`;
  });
  container.addEventListener("pointerout", (event) => {
    const card = (event.target as Element).closest<HTMLElement>(".anime");
    if (card && !card.contains(event.relatedTarget as Node | null)) card.style.transform = "";
  });
}

export function onKonami(callback: () => void) {
  const code = "ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a".split(" ");
  let index = 0;
  document.addEventListener("keydown", (event) => {
    index = event.key === code[index] ? index + 1 : event.key === code[0] ? 1 : 0;
    if (index === code.length) {
      index = 0;
      callback();
    }
  });
}
