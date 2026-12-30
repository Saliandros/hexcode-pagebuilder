import React from "react";
import { ArrowLeft } from "lucide-react";

// Klik på Tilbage → onBack afgør, om du kommer til kortets indstillinger eller listen over tools.
// Så kan alle paneler bruge samme tilbageknap.
export default function SettingsHeading({ id, title, onBack }) {
  return (
    <header className="flex items-start justify-between gap-2">
      <h2 id={id} className="text-sm font-semibold">
        {title}
      </h2>
      <button
        type="button"
        aria-label="Tilbage"
        onClick={onBack}
        className="grid size-8 shrink-0 place-items-center rounded-md hover:bg-purple-100"
      >
        <ArrowLeft size={18} aria-hidden="true" />
      </button>
    </header>
  );
}
