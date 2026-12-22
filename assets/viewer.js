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

  function show(i) {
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
    });
  });
  previous.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  document.getElementById("view-close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
})();
