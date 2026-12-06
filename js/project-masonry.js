(() => {
  const masonry = document.querySelector(".project-gallery__grid");
  if (!masonry) return;

  const items = Array.from(masonry.querySelectorAll(".project-gallery__item"));

  const resetMasonryEnd = (masonry) => {
    masonry.style.removeProperty("block-size");
    masonry.querySelectorAll(".project-gallery__item--aligned").forEach(item => {
      item.classList.remove("project-gallery__item--aligned");
      item.style.removeProperty("--aligned-height");
      item.style.removeProperty("--aligned-offset");
    });
  };

  const alignMasonryEnd = (masonry, items) => {
    const columns = new Map();
    for (const item of items) {
      const rect = item.getBoundingClientRect();
      if (rect.height === 0) continue;
      const column = Math.round(rect.left);
      if (!columns.has(column)) columns.set(column, []);
      columns.get(column).push({ item, rect });
    }
    if (columns.size < 2) return;

    const tails = Array.from(columns.values(), column =>
      column.sort((a, b) => a.rect.top - b.rect.top).slice(-3)
    );
    const bottoms = tails.map(tail => tail[tail.length - 1].rect.bottom);
    const highestBottom = Math.min(...bottoms);
    const lowestBottom = Math.max(...bottoms);
    if (lowestBottom - highestBottom < 1) return;

    // Share the adjustment across the last few tiles to keep crops modest.
    const targetBottom = (highestBottom + lowestBottom) / 2;
    const originalGrid = masonry.getBoundingClientRect();
    tails.forEach((tail, index) => {
      const totalHeight = tail.reduce((sum, { rect }) => sum + rect.height, 0);
      const ratio = (targetBottom - bottoms[index]) / totalHeight;
      let offset = 0;
      for (const { item, rect } of tail) {
        const change = rect.height * ratio;
        item.style.setProperty("--aligned-offset", offset + "px");
        item.style.setProperty("--aligned-height", (rect.height + change) + "px");
        item.classList.add("project-gallery__item--aligned");
        offset += change;
      }
    });
    masonry.style.blockSize = (originalGrid.height + targetBottom - lowestBottom) + "px";
  };

  const resizeMasonry = () => {
    resetMasonryEnd(masonry);
    const gap = window.innerWidth >= 1200 ? 20 : (window.innerWidth >= 480 ? 16 : 12);
    for (const item of items) item.style.gridRowEnd = "auto";

    const spans = items.map(item => {
      const { height, width } = item.getBoundingClientRect();
      const img = item.querySelector("img");
      const imageWidth = Number(img?.getAttribute("width"));
      const imageHeight = Number(img?.getAttribute("height"));
      const tileHeight = height || (imageWidth > 0 ? width * imageHeight / imageWidth : 0);
      return tileHeight > 0 ? "span " + Math.ceil((tileHeight + gap) / 5) : "auto";
    });

    items.forEach((item, index) => { item.style.gridRowEnd = spans[index]; });
    alignMasonryEnd(masonry, items);
  };

  let frame = 0;
  const scheduleLayout = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      resizeMasonry();
    });
  };

  masonry.classList.add("is-grid");
  resizeMasonry();
  window.addEventListener("resize", scheduleLayout);
  masonry.addEventListener("load", resizeMasonry, true);
})();
