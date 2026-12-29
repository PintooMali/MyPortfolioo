import moonMap from "../assets/scene/moon-map.webp";
import { orbits, place } from "./orbits";
import type { SphereMessage } from "./sphere.worker";

const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");

/** Brings the hero's sphere and planets to life. Returns the day/night change. */
export function startScene(box: HTMLElement) {
  const rig = box.querySelector<HTMLElement>("[data-rig]")!;
  const holder = box.querySelector<HTMLElement>(".sphere")!;
  const canvas = box.querySelector("canvas")!;
  // Without worker drawing the still picture stays, and the planets still move.
  const worker = "transferControlToOffscreen" in canvas
    ? new Worker(new URL("./sphere.worker.ts", import.meta.url), { type: "module" })
    : null;
  const tell = (message: SphereMessage, transfer: Transferable[] = []) => worker?.postMessage(message, transfer);
  const planets = [...box.querySelectorAll<HTMLElement>("[data-planet]")].map((el) => {
    const [orbit, at] = el.dataset.planet!.split(",").map(Number);
    return { el, orbit: orbits[orbit], at, front: el.style.zIndex === "4", motion: undefined as Animation | undefined };
  });

  let sun = root.dataset.theme === "light";
  let visible = true;
  let layering = 0;

  // The canvas replaces the still picture once its sphere has been drawn.
  const ready = new Set<string>();
  const show = () => holder.classList.toggle("live", ready.has(sun ? "sun" : "moon"));

  // Each planet follows a full lap of keyframes, which the browser can run
  // without the page's main thread.
  const STEPS = 60;
  const launch = () => {
    for (const p of planets) {
      p.motion?.cancel();
      const lap = Array.from({ length: STEPS + 1 }, (_, i) => {
        const at = place(p.orbit, p.at + (i * 360) / STEPS);
        return { transform: `translate(${at.x.toFixed(2)}cqw,${at.y.toFixed(2)}cqw) scale(${at.scale.toFixed(3)})` };
      });
      p.motion = p.el.animate(lap, { duration: p.orbit.seconds * 1000, iterations: Infinity });
    }
  };

  // Moves planets in front of or behind the sphere as they come round.
  const layer = () => {
    for (const p of planets) {
      const time = Number(p.motion?.currentTime ?? 0) / 1000;
      const { front } = place(p.orbit, p.at + (time * 360) / p.orbit.seconds);
      if (front === p.front) continue;
      p.front = front;
      p.el.style.zIndex = front ? "4" : "1";
    }
  };

  // Everything rests while the hero is off screen, and for reduced motion.
  const update = () => {
    const paused = root.dataset.motion === "paused";
    tell({ running: visible && !still.matches, paused });
    clearInterval(layering);
    if (still.matches) {
      planets.forEach((p) => p.motion?.cancel());
      return;
    }
    if (!planets[0].motion || planets[0].motion.playState === "idle") launch();
    planets.forEach((p) => (visible && !paused ? p.motion?.play() : p.motion?.pause()));
    if (visible && !paused) layering = window.setInterval(layer, 120);
  };

  new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    tell({ pixels: Math.round(Math.min(width * 0.82 * Math.min(devicePixelRatio, 2), 900)) });
  }).observe(box);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(box);
  still.addEventListener("change", update);
  new MutationObserver(update).observe(root, { attributeFilter: ["data-motion"] });

  if (worker) {
    const offscreen = canvas.transferControlToOffscreen();
    tell({ start: { canvas: offscreen, moonMap: moonMap.src }, sun }, [offscreen]);
    worker.addEventListener("message", ({ data }) => {
      ready.add(data);
      show();
    });
  }

  // The light follows the pointer across the page.
  addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || !visible || still.matches) return;
    const r = box.getBoundingClientRect();
    const x = (event.clientX - r.left - r.width / 2) / r.width;
    const y = -(event.clientY - r.top - r.height / 2) / r.height;
    const far = Math.max(Math.hypot(x, y), 0.45);
    tell({ light: [(x / far) * 0.85, (y / far) * 0.85] });
  }, { passive: true });

  const swap = (toSun: boolean) => {
    sun = toSun;
    tell({ sun });
    show();
  };

  let turn = 0;
  /** Sets the current sphere behind the hills and raises the other one. */
  return async (toSun: boolean) => {
    const mine = ++turn;
    if (still.matches || !visible) {
      swap(toSun);
      return;
    }
    const from = getComputedStyle(rig).transform;
    rig.getAnimations().forEach((a) => a.cancel());
    const down = `translateY(${innerHeight}px)`;
    await rig.animate({ transform: [from, down] }, { duration: 650, easing: "cubic-bezier(.6,0,.9,.5)", fill: "forwards" }).finished.catch(() => {});
    if (mine !== turn) return;
    swap(toSun);
    rig.getAnimations().forEach((a) => a.cancel());
    rig.animate({ transform: [down, "none"] }, { duration: 1100, easing: "cubic-bezier(.12,.8,.2,1)" });
  };
}
