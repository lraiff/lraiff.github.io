// Full-screen photo viewer: arrow keys, swipe, Escape.
const dialog = document.querySelector("dialog");
const links = [...document.querySelectorAll("[data-photo]")];
if (dialog && links.length) {
  const img = dialog.querySelector("img"), cap = dialog.querySelector("p");
  let at = 0, downX = null;
  const show = (i) => {
    at = (i + links.length) % links.length;
    const a = links[at];
    img.src = a.href;
    img.alt = a.querySelector("img").alt;
    cap.textContent = a.dataset.title || "";
  };
  links.forEach((a, i) => a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault(); show(i); dialog.showModal();
  }));
  dialog.querySelector("[data-prev]").onclick = () => show(at - 1);
  dialog.querySelector("[data-next]").onclick = () => show(at + 1);
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
  img.addEventListener("pointerdown", (e) => { downX = e.clientX; });
  img.addEventListener("pointerup", (e) => {
    if (downX !== null && Math.abs(e.clientX - downX) > 50) show(at + (e.clientX < downX ? 1 : -1));
    downX = null;
  });
  dialog.addEventListener("close", () => links[at].focus());
}
