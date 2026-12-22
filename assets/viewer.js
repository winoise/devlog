(() => {
  const viewer = document.getElementById("viewer");
  if (!viewer || typeof viewer.showModal !== "function") return;

  // 평범한 Markdown 이미지도 확대할 수 있다. 이미 링크가 있으면 원래 동작을 지킨다.
  for (const image of document.querySelectorAll(".prose img")) {
    if (image.closest("a")) continue;
    const link = document.createElement("a");
    link.href = image.src;
    link.className = "shot";
    link.title = "확대해서 보기";
    image.replaceWith(link);
    link.append(image);
  }
  const shots = Array.from(document.querySelectorAll(".prose a.shot, [data-zoom]"));
  if (shots.length === 0) return;
  const display = document.getElementById("view-image");
  const label = document.getElementById("view-label");
  const count = document.getElementById("view-count");
  const previous = document.getElementById("view-prev");
  const next = document.getElementById("view-next");
  previous.hidden = next.hidden = shots.length < 2;
  let index = 0;
  const motion = () => viewer.animate && !document.documentElement.hasAttribute("data-still") &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;

  function zoom(out) {
    const source = shots[index].querySelector("img").getBoundingClientRect();
    const box = viewer.getBoundingClientRect();
    const dx = source.x + source.width / 2 - box.x - box.width / 2;
    const dy = source.y + source.height / 2 - box.y - box.height / 2;
    const scale = Math.max(.1, Math.min(.95, source.width / box.width, source.height / box.height));
    return viewer.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${scale})`, opacity: 0.2 },
      { transform: "none", opacity: 1 }
    ], {duration: out ? 150 : 200, direction: out ? 'reverse' : 'normal', easing: out ? 'ease-in' : 'ease-out'});
  }
  function dismiss() {
    if (!motion()) return viewer.close();
    const end = zoom(true);
    end.onfinish = () => { if (viewer.open) viewer.close(); };
  }

  function show(i) {
    if (viewer.open && motion()) {
      display.animate([{ opacity: .35, transform: 'translateX('+(i>index?12:-12)+'px)' },
        {opacity:1, transform:'none'}], {duration:170, easing:'ease-out'});
    }
    index = (i + shots.length) % shots.length;
    const shot = shots[index];
    display.src = shot.href;
    display.alt = shot.querySelector("img").alt;
    label.textContent = shot.closest("figure")?.querySelector("figcaption")?.textContent || display.alt;
    count.textContent = (index + 1) + " / " + shots.length;
  }

  shots.forEach((shot, i) => {
    shot.setAttribute("aria-haspopup", "dialog");
    shot.addEventListener("click", event => {
      if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      show(i);
      viewer.showModal();
      if (motion()) zoom(false);
    });
  });
  previous.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  document.getElementById("view-close").addEventListener("click", dismiss);
  viewer.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dismiss();
  });
})();
