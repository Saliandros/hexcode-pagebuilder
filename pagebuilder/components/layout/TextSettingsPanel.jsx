import React from "react";
import { TEXT_TAGS } from "../tools/TextEditor.jsx";
import SettingsPanelHeading from "./SettingsPanelHeading.jsx";

export default function TextSettingsPanel({ element, onChange, onBack, onRemove }) {
  return (
    <aside aria-labelledby="text-settings-heading" className="bg-[#faf5ff] p-4">
      <SettingsPanelHeading id="text-settings-heading" title="Tekstindstillinger" onBack={onBack} />

      <label className="mt-4 grid gap-1 text-sm">
        HTML-element
        <select
          value={element.tag}
          onChange={(event) => onChange({ tag: event.target.value })}
          className="rounded border border-slate-300 bg-white p-2"
        >
          {TEXT_TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {tag.toUpperCase()}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-4 grid gap-1 text-sm">
        Indhold
        <textarea
          rows={5}
          value={element.text}
          onChange={(event) => onChange({ text: event.target.value })}
          className="rounded border border-slate-300 bg-white p-2"
        />
      </label>

      <button type="button" onClick={onRemove} className="mt-4 block text-sm text-red-700 underline">
        Fjern tekst
      </button>
    </aside>
  );
}
