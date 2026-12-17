import React from "react";
import SettingsPanelHeading from "./SettingsPanelHeading.jsx";

export function isValidDestinationUrl(value) {
  const url = value.trim();
  if (!url) return true;
  if (/[\s\\]/.test(url)) return false;
  if (/^(\/(?!\/)|#)/.test(url)) return true;
  return /^https?:\/\/[^/?#]/i.test(url) && URL.canParse(url);
}

const field = "min-w-0 w-full rounded border border-slate-300 bg-white p-2";

export default function LinkAndButtonSettingsPanel({ element, onChange, onTypeChange, onBack, onRemove }) {
  const isButton = element.type === "button";
  const invalid = !isValidDestinationUrl(element.url);
  return (
    <aside aria-labelledby="link-and-button-heading" className="min-w-0 bg-[#faf5ff] p-4 text-sm">
      <SettingsPanelHeading id="link-and-button-heading" title={isButton ? "Knapindstillinger" : "Linkindstillinger"} onBack={onBack} />
      <div className="mt-4 grid gap-3">
        <label className="grid gap-1">
          Vis som
          <select className={field} value={element.type} onChange={(event) => onTypeChange(event.target.value)}>
            <option value="button">Knap (CTA)</option>
            <option value="link">Tekstlink</option>
          </select>
        </label>
        <label className="grid gap-1">
          {isButton ? "Knaptekst" : "Linktekst"}
          <input className={field} value={element.text} onChange={(e) => onChange({ text: e.target.value })} />
        </label>
        <label className="grid gap-1">
          Webadresse (URL)
          <input className={field} inputMode="url" placeholder="/privatlivspolitik/"
            value={element.url} aria-invalid={invalid} spellCheck={false}
            onChange={(e) => onChange({ url: e.target.value })} />
          <span className={invalid ? "text-xs text-red-700" : "text-xs text-slate-600"}>
            Brug https://, http://, en sti som /kontakt/ eller et anker som #kontakt.
          </span>
        </label>
        {(!element.text.trim() || !element.url.trim()) && (
          <p className="text-xs text-slate-600">Udfyld både tekst og adresse for at vise elementet på hjemmesiden.</p>
        )}
        {isButton && (
          <fieldset className="grid gap-3 border-t border-purple-200 pt-3">
            <legend className="pr-2 font-semibold">Udseende</legend>
            {[
              ["backgroundColor", "Baggrundsfarve"],
              ["textColor", "Tekstfarve"],
              ["borderColor", "Kantfarve"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between">
                {label}
                <input type="color" className="h-8 w-12 cursor-pointer" value={element[key]}
                  onChange={(e) => onChange({ [key]: e.target.value })} />
              </label>
            ))}
            {[
              ["borderWidth", "Kanttykkelse"],
              ["radius", "Hjørneradius"],
              ["fontSize", "Skriftstørrelse"],
              ["paddingX", "Vandret padding"],
              ["paddingY", "Lodret padding"],
            ].map(([key, label]) => (
              <label key={key} className="grid grid-cols-[1fr_4.5rem] items-center gap-1 text-xs">
                {label} (px)
                <input type="number" min={key === "fontSize" ? 1 : 0} className={field}
                  value={element[key]}
                  onChange={({ target }) => {
                    if (target.validity.valid && Number.isSafeInteger(target.valueAsNumber)) {
                      onChange({ [key]: target.valueAsNumber });
                    }
                  }} />
              </label>
            ))}
          </fieldset>
        )}
        <button type="button" onClick={onRemove} className="text-left text-red-700 underline">
          {isButton ? "Fjern knap" : "Fjern link"}
        </button>
      </div>
    </aside>
  );
}
