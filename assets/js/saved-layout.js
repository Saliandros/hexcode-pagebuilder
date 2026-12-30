// Vælg fuld bredde → sektionen skal nå ud til vinduets kanter, selv om temaet har en smal tekstspalte.
for (const layout of document.querySelectorAll(".hexcode-layout:has(> [data-hexcode-full-width])")) {
  if (layout.firstElementChild.hasAttribute("data-hexcode-full-width")) {
    layout.closest("main")?.style.setProperty("padding-block-start", "0px");
  }

  function updateFullWidth() {
    const left = layout.getBoundingClientRect().left + window.scrollX;
    layout.style.setProperty("--hexcode-layout-width", `${document.documentElement.clientWidth}px`);
    layout.style.setProperty("--hexcode-layout-left", `${-left}px`);
  }

  updateFullWidth();
  // Skift vinduets størrelse → mål igen, så sektionen stadig følger begge kanter.
  const observer = new ResizeObserver(updateFullWidth);
  observer.observe(document.documentElement);
  observer.observe(layout);
}
