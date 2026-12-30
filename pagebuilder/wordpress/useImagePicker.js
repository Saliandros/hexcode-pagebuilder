import { useEffect, useRef } from "react";

export default function useImagePicker(element, onChange) {
  const mediaFrame = useRef(null);
  // Tidligere tjek til lokal udvikling uden WordPress:
  // const isMediaLibraryAvailable = typeof window.wp?.media === "function";

  // Adgang til mediebiblioteket → PHP sætter data-can-upload til 1, når brugeren må uploade filer.
  const canUpload = document.getElementById("hexcode-editor").dataset.canUpload === "1";
  const isMediaLibraryAvailable = canUpload && typeof window.wp.media === "function";

  // Fjern WordPress-vinduet, når billedpanelet lukkes, så det næste billede får sit eget valg.
  useEffect(() => () => {
    mediaFrame.current?.remove();
    mediaFrame.current = null;
  }, []);

  // Vælg et billede → WordPress sender både ID og billedadresse.
  // ID’et gemmes med layoutet. Adressen bruges til at vise billedet med det samme.
  function chooseImage() {

    // Første klik → opret billedvælgeren. Ved næste klik genbruger vi samme vindue.
    if (!mediaFrame.current) {
      const frame = window.wp.media({
        title: "Vælg eller upload et billede",
        button: { text: "Vælg billede" },
        library: { type: "image" },
        multiple: false,
      });

      // Klik på Vælg billede → hent den valgte fil og send dens oplysninger til editoren.
      frame.on("select", () => {
        const selected = frame.state().get("selection").first();
        if (!selected) return;
        const image = selected.toJSON();
        onChange({
          attachmentId: image.id,
          previewUrl: image.sizes?.large?.url ?? image.url,
          mediaAlt: image.alt ?? "",

          // Skift billede → undgå at overføre det gamle billedes beskrivelse til det nye.
          alt: image.id === element.attachmentId ? element.alt : null,
        });
      });
      mediaFrame.current = frame;
    }
    mediaFrame.current.open();
  }

  return { isMediaLibraryAvailable, chooseImage };
}
