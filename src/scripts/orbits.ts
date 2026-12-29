/** Sizes are percentages of the orbit's box; angles are in degrees. */
export const orbits = [
  { rx: 48, ry: 13, tilt: -16, seconds: 34, planets: [{ at: 60, label: "React" }, { at: 185, label: "GenAI" }, { at: 300 }] },
  { rx: 45, ry: 14, tilt: 42, seconds: 42, planets: [{ at: 20, label: "FastAPI" }, { at: 140 }, { at: 215, label: "SQL" }] },
  { rx: 46, ry: 11, tilt: 104, seconds: 50, planets: [{ at: 5, label: "{ }" }, { at: 110 }, { at: 190, label: "AWS" }] },
];

export function place(orbit: { rx: number; ry: number; tilt: number }, degrees: number) {
  const a = (degrees * Math.PI) / 180;
  const tilt = (orbit.tilt * Math.PI) / 180;
  const x = orbit.rx * Math.cos(a);
  const y = orbit.ry * Math.sin(a);
  return {
    x: x * Math.cos(tilt) - y * Math.sin(tilt),
    y: x * Math.sin(tilt) + y * Math.cos(tilt),
    // At the far ends of an orbit a planet is clear of the sphere, so it can sit
    // above the orbit lines.
    front: Math.sin(a) > 0 || Math.abs(Math.cos(a)) > 0.75,
    scale: 0.9 + 0.18 * Math.sin(a),
  };
}
