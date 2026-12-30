import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function EditorLayout({ isPanelOpen, onToggle, sidebar, children }) {
  // Klik på pilen → onToggle ændrer isPanelOpen i useEditor. Pilen skifter retning, så den viser næste handling.
  const PanelIcon = isPanelOpen ? ChevronLeft : ChevronRight;
  const panelLabel = isPanelOpen ? "Skjul sidepanelet" : "Vis sidepanelet";

  return (
    <main
      className={`grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)]
        transition-[grid-template-columns] duration-300 ease-in-out
        motion-reduce:transition-none md:grid-rows-1 ${
          isPanelOpen
            ? "md:grid-cols-[16rem_minmax(0,1fr)]"
            : "md:grid-cols-[0px_minmax(0,1fr)]"
        }`}
    >
      {/* Klik på pilen → sidepanelet glider ind eller ud.
          Panelet bliver i HTML’en, så CSS kan animere bevægelsen.
          Bredde eller højde på 0 → Tab kan stadig nå knapperne.
          inert → blokerer klik og fokus i det lukkede panel. */}
      <aside
        aria-label="Sidepanel"
        id="editor-side-panel"
        inert={!isPanelOpen}
        className={`grid min-h-0 min-w-0 overflow-hidden transition-[grid-template-rows]
          duration-300 ease-in-out motion-reduce:transition-none md:grid-rows-1 ${
            isPanelOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
      >
        {/* Fast bredde på indholdet → ingen nye linjeskift under animationen. */}
        <div
          className={`grid max-h-[45dvh] min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain
            md:max-h-none md:w-64 md:motion-safe:transition-transform
            md:duration-300 md:ease-in-out ${
              isPanelOpen ? "" : "md:-translate-x-full"
            }`}
        >
          {sidebar}
        </div>
      </aside>

      <div className="relative grid min-h-0 min-w-0">
        {/* Knap uden for panelet → stadig aktiv, når panelet er lukket. */}
        <button
          type="button"
          aria-label={panelLabel}
          aria-expanded={isPanelOpen}
          aria-controls="editor-side-panel"
          title={panelLabel}
          onClick={onToggle}
          className="absolute top-1/2 left-0 z-10 grid h-11 w-4 -translate-y-1/2
            place-items-center rounded-r-lg bg-[#414b57] text-white hover:bg-[#556170]
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a704ec]"
        >
          <PanelIcon size={12} aria-hidden="true" />
        </button>
        {children}
      </div>
    </main>
  );
}
