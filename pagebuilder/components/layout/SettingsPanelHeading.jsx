import React from "react";
import { ArrowLeft } from "lucide-react";

export default function SettingsPanelHeading({ id, title, onBack }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <h2 id={id} className="text-sm font-semibold">
        {title}
      </h2>
      <button
        type="button"
        aria-label="Tilbage til elementer"
        onClick={onBack}
        className="grid size-8 shrink-0 place-items-center rounded-md hover:bg-purple-100"
      >
        <ArrowLeft size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
