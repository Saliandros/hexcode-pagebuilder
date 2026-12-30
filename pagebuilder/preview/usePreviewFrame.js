import { useLayoutEffect, useState } from "react";

export default function usePreviewFrame(firstSectionIsFullWidth) {
  const [previewTarget, setPreviewTarget] = useState(null);
  const [previewUnavailable, setPreviewUnavailable] = useState(false);

  useLayoutEffect(() => {
    const main = previewTarget?.host.closest("main");
    if (!main || !firstSectionIsFullWidth) return;

    // Når første sektion fylder hele bredden, fjerner vi den ekstra luft over den.
    const property = "padding-block-start";
    const originalPadding = main.style.getPropertyValue(property);
    const originalPriority = main.style.getPropertyPriority(property);
    main.style.setProperty(property, "0px");

    return () => {
      if (originalPadding) {
        main.style.setProperty(property, originalPadding, originalPriority);
      } else {
        main.style.removeProperty(property);
      }
    };
  }, [previewTarget, firstSectionIsFullWidth]);

  useLayoutEffect(() => {
    if (!previewTarget) return;

    const mount = previewTarget.host;
    const viewport = mount.ownerDocument.documentElement;

    function updateFullWidth() {
      // Vi måler sidens bredde og afstanden til venstre kant, så sektionen kan gå helt ud til begge kanter.
      const contentLeft = mount.getBoundingClientRect().left;
      mount.style.setProperty(
        "--hexcode-preview-width",
        `${viewport.clientWidth}px`,
      );
      mount.style.setProperty("--hexcode-preview-left", `${-contentLeft}px`);
    }

    updateFullWidth();
    const observer = new ResizeObserver(updateFullWidth);
    observer.observe(viewport);
    observer.observe(mount);

    return () => observer.disconnect();
  }, [previewTarget]);

  // WordPress-siden er indlæst → find det tomme felt, som PHP har sat ind i temaet.
  // Mangler feltet, viser PagePreview en besked om, at siden ikke kan redigeres her.
  function connectPreview(event) {
    const mount = event.currentTarget.contentDocument?.getElementById(
      "hexcode-preview-root",
    );
    setPreviewUnavailable(!mount);

    // Vis layoutet i en Shadow DOM, så editorens CSS ikke ændrer temaets menu og sidefod.
    setPreviewTarget(
      mount ? (mount.shadowRoot ?? mount.attachShadow({ mode: "open" })) : null,
    );
  }

  return { previewTarget, previewUnavailable, connectPreview };
}
