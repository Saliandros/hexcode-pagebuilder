import React from "react";

export default function PreviewCanvas({ previewUrl }) {
  // Vis WordPress-siden kant til kant i previewets egen ramme.
  return (
    <main aria-label="Forhåndsvisning" className="relative min-h-72 min-w-0 bg-white">
      {previewUrl && (
        <iframe
          title="Forhåndsvisning af WordPress-siden"
          src={previewUrl}
          className="absolute inset-0 h-full w-full border-0"
        />
      )}
    </main>
  );
}
