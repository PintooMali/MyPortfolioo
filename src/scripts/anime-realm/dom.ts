export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
}

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Escapes text from the remote JSON before it goes into an HTML string. */
export const esc = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, (c) => entities[c]);

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
