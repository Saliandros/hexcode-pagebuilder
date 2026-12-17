import React from "react";

export default function ElementPanel() {
  return (
    <aside
      aria-labelledby="elements-heading"
      className="border-b border-slate-200 bg-[#faf5ff] p-4 md:border-r md:border-b-0"
    >
      <h2 id="elements-heading" className="text-sm font-semibold">
        Elementer
      </h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {[
          ["section", "Section"],
          ["text", "Tekst"],
          ["image", "Billede"],
          ["link", "Link"],
          ["button", "Knap"],
          ["card", "Card"],
        ].map(([type, label]) => (
          <button
            key={type}
            type="button"
            draggable
            onDragStart={(event) => {
              event.dataTransfer.setData("application/x-hexcode-tool", type);
              event.dataTransfer.effectAllowed = "copy";
            }}
            className="cursor-grab rounded-md border border-purple-200 bg-white px-3 py-2 text-sm active:cursor-grabbing"
          >
            {label}
          </button>
        ))}
      </div>
    </aside>
  );
}
