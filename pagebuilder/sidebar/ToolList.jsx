import React from "react";

export default function ToolList() {
  return (
    <section
      aria-labelledby="tools-heading"
      className="border-b border-slate-200 bg-[#faf5ff] p-4 md:border-r md:border-b-0"
    >
      {/* aria-labelledby peger på overskriftens ID, så skærmlæsere kan kalde området “Tools”. */}
      <h2 id="tools-heading" className="text-sm font-semibold">
        Tools
      </h2>

      {/* Hvert par består af en type og en knaptekst. Fx bruger koden “image”, mens du ser “Billede”.
          map laver én knap pr. par, så alle tools kan bruge den samme kode til at trække og slippe. */}
      <ul className="mt-4 flex flex-wrap gap-2">
        {[
          ["section", "Section"],
          ["text", "Tekst"],
          ["image", "Billede"],
          ["link", "Link"],
          ["button", "Knap"],
          ["card", "Card"],
        ].map(([type, label]) => (
          <li key={type}>
            {/* draggable gør knappen trækbar. Når du begynder at trække, kalder browseren onDragStart. */}
            <button
              type="button"
              draggable
              onDragStart={(event) => {
                // Træk Billede → dataTransfer gemmer “image” under navnet “application/x-hexcode-tool”.
                // Slip i en sektion → handleDrop i PagePreview.jsx bruger samme navn til at hente typen.
                event.dataTransfer.setData("application/x-hexcode-tool", type);

                // “copy” viser browseren, at du tilføjer nyt indhold. Knappen bliver i listen.
                event.dataTransfer.effectAllowed = "copy";
              }}
              className="cursor-grab rounded-md border border-purple-200 bg-white px-3 py-2 text-sm active:cursor-grabbing"
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
