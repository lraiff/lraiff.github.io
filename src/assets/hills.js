import { ridge, W, LAYERS } from "./ridges.js";
const svg = document.querySelector("[data-hills]");
const button = document.querySelector("[data-ripple]");
if (svg && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const paths = [...svg.querySelectorAll("path")];
  let start = 0, x0 = W / 2, frame = 0;
  const step = (now) => {
    const t = (now - start) / 1000, done = t > 5;
    paths.forEach((p, i) => p.setAttribute("d", ridge(i, done ? null : { x: x0, t })));
    frame = done ? 0 : requestAnimationFrame(step);
  };
  const send = (x) => { x0 = x; start = performance.now(); if (!frame) frame = requestAnimationFrame(step); };
  svg.addEventListener("click", (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    send(p.x);
  });
  button.hidden = false;
  button.addEventListener("click", () => send(W / 2));
}
