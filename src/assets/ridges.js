// The hills. Each one is a slow landscape plus a few evoked-response shapes
// (a small rise, a dip, a broad rise). Used at build time and in the browser.
export const W = 1600, H = 620, LAYERS = 6;
const g = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const evoked = (x, c, s) => 0.45 * g(x, c, 26 * s) - 0.75 * g(x, c + 62 * s, 34 * s) + 1.15 * g(x, c + 150 * s, 62 * s);
const centres = [[330, 1080], [120, 760, 1290], [480, 1010], [60, 640, 1240], [300, 880], [130, 700, 1180]];

export function ridge(i, ripple) {
  const base = 250 + i * 58, amp = 86 - i * 5;
  let d = `M0 ${H}`;
  for (let x = 0; x <= W; x += 8) {
    let h = 0.34 * Math.sin(x / (210 - i * 9) + i * 2.1) + 0.2 * Math.sin(x / (97 + i * 7) + i * 4.7) + 0.05 * Math.sin(x / 31 + i);
    for (const c of centres[i]) h += 0.8 * evoked(x, c, 0.9 + 0.12 * ((i + c) % 3));
    let y = base - amp * h;
    if (ripple) {
      // Nearest hill answers first, farthest last.
      const t = ripple.t - (LAYERS - 1 - i) * 0.16;
      if (t > 0) {
        const r = Math.abs(x - ripple.x) - t * 560;
        y -= 34 * Math.exp(-t * 0.95) * Math.min(1, t * 5) * Math.cos(r / 34) * Math.exp(-((r / 105) ** 2));
      }
    }
    d += `L${x} ${y.toFixed(1)}`;
  }
  return d + `L${W} ${H}Z`;
}
