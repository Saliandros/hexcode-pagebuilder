import React from "react";
import { ImageIcon } from "lucide-react";

// Tilføj et billede uden at vælge en fil → vis en tom billedplads.
// Findes der allerede et billed-ID uden en adresse, får du i stedet besked om at vælge et nyt billede.
export default function Image({ image, selected, onSelect }) {
  return (
    <button
      type="button"
      aria-label="Rediger billede"
      onClick={onSelect}
      className={`block min-w-0 self-start cursor-pointer hover:outline-1 hover:outline-purple-400 ${selected ? "outline-1 outline-[#a704ec]" : ""}`}
    >
      {image.previewUrl ? (
        <img
          src={image.previewUrl}
          alt={image.alt ?? image.mediaAlt ?? ""}
          draggable={false}
          className="block max-w-full object-cover"
          style={{
            width: image.width ?? "auto",
            height: image.height ?? "auto",
            marginLeft: ["center", "right"].includes(image.align) ? "auto" : 0,
            marginRight: image.align === "right" ? 0 : "auto",
            borderRadius: image.radius ?? 0,
          }}
        />
      ) : (
        <span className="grid min-h-32 place-content-center justify-items-center gap-2 rounded border border-dashed border-purple-300 bg-purple-50 text-sm text-slate-600">
          <ImageIcon size={28} aria-hidden="true" />
          {image.attachmentId ? "Billedet mangler – vælg et nyt" : "Vælg billede"}
        </span>
      )}
    </button>
  );
}
