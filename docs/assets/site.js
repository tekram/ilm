// Class page: filter the lesson list.
const find = document.querySelector("#find");
if (find) {
  find.closest(".find").hidden = false;
  const months = [...document.querySelectorAll(".month")];
  const count = document.querySelector(".find output");
  const none = document.querySelector(".none");
  const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f'‘’ʿʾ]/g, "").toLowerCase();
  const apply = () => {
    const words = plain(find.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const month of months) {
      const name = month.querySelector("h2").textContent;
      let any = false;
      for (const item of month.querySelectorAll("li")) {
        const text = plain(name + " " + item.textContent);
        item.hidden = !words.every((w) => text.includes(w));
        if (!item.hidden) { any = true; shown++; }
      }
      month.hidden = !any;
    }
    count.textContent = `${shown} lesson${shown === 1 ? "" : "s"}`;
    none.hidden = shown > 0;
  };
  find.addEventListener("input", apply);
  if (find.value) apply();
}

// Lesson page: collapse the contents on small screens, mark the current section on large ones.
const margin = document.querySelector(".margin");
if (margin) {
  if (matchMedia("(max-width: 1020px)").matches) margin.open = false;
  const links = [...margin.querySelectorAll("a")];
  const heads = links.map((a) => document.getElementById(a.hash.slice(1)));
  let current = null;
  let queued = false;
  const mark = () => {
    queued = false;
    let i = heads.findLastIndex((h) => h.getBoundingClientRect().top < 120);
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = heads.length - 1;
    if (links[i] === current) return;
    current?.removeAttribute("aria-current");
    current = links[i] ?? null;
    if (!current) return;
    current.setAttribute("aria-current", "true");
    // Scroll only the margin itself, never the page.
    const box = margin.getBoundingClientRect();
    const at = current.getBoundingClientRect();
    if (at.top < box.top || at.bottom > box.bottom) margin.scrollTop += at.top - box.top - box.height / 2;
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();
}
