import React from "react";
import { ArrowLeft } from "lucide-react";

// Klik på logoet → åbn globale indstillinger. Prototypen har kun overskrift og tilbageknap her.
export default function GlobalSettings({ onBack }) {
  return (
    <section aria-labelledby="global-settings-heading" className="bg-[#faf5ff] p-4">
      <header className="flex items-start justify-between gap-2">
        <h2 id="global-settings-heading" className="text-sm font-semibold">
          Globale indstillinger
        </h2>

        <button
          type="button"
          aria-label="Tilbage til tools"
          onClick={onBack}
          className="grid size-8 shrink-0 place-items-center rounded-md
            text-slate-700 hover:bg-purple-100
            focus-visible:outline-2 focus-visible:outline-[#a704ec]"
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
      </header>
    </section>
  );
}
