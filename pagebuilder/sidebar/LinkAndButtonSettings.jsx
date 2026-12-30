import { isValidDestinationUrl } from "../tools/isValidDestinationUrl.js";
import React from "react";
import ButtonAppearance from "./ButtonAppearance.jsx";
import SettingsHeading from "./SettingsHeading.jsx";

const field = "min-w-0 w-full rounded border border-slate-300 bg-white p-2";

export default function LinkAndButtonSettings({ element, onChange, onTypeChange, onBack, onRemove }) {
  const isButton = element.type === "button";
  const isIncomplete = !element.text.trim() || !element.url.trim();
  const invalid = !isValidDestinationUrl(element.url);

  return (
    <section aria-labelledby="link-and-button-heading" className="min-w-0 bg-[#faf5ff] p-4 text-sm">
      <SettingsHeading id="link-and-button-heading" title={isButton ? "Knapindstillinger" : "Linkindstillinger"} onBack={onBack} />
      <fieldset className="mt-4 grid min-w-0 gap-3">
        <legend className="sr-only">Link og knap</legend>

        {/* Vis som → skift mellem link og knap uden at miste tekst og adresse. */}
        <label className="grid gap-1">
          Vis som
          <select className={field} value={element.type} onChange={(event) => onTypeChange(event.target.value)}>
            <option value="button">Knap (CTA)</option>
            <option value="link">Tekstlink</option>
          </select>
        </label>

        {/* Tekst → samme felt bruges til både link og knap. */}
        <label className="grid gap-1">
          {isButton ? "Knaptekst" : "Linktekst"}
          <input className={field} value={element.text} onChange={(event) => onChange({ text: event.target.value })} />
        </label>

        {/* Skriv en adresse → ugyldigt format markeres med rød hjælpetekst. */}
        <label className="grid gap-1">
          Webadresse (URL)
          <input className={field} inputMode="url" placeholder="/privatlivspolitik/"
            value={element.url} aria-invalid={invalid} spellCheck={false}
            onChange={(event) => onChange({ url: event.target.value })} />
          <span className={invalid ? "text-xs text-red-700" : "text-xs text-slate-600"}>
            Brug https://, http://, en sti som /kontakt/ eller et anker som #kontakt.
          </span>
        </label>

        {/* Tom tekst eller adresse → layoutet kan gemmes, men PHP skjuler linket på siden. */}
        {isIncomplete && (
          <p className="text-xs text-slate-600">Udfyld både tekst og adresse for at vise linket eller knappen på hjemmesiden.</p>
        )}

        {/* Vælg Knap → vis de ekstra felter til farver og mål. */}
        {isButton && <ButtonAppearance button={element} onChange={onChange} />}

        {/* Fjern → send valget videre til useEditor, som fjerner det fra siden. */}
        <button type="button" onClick={onRemove} className="text-left text-red-700 underline">
          {isButton ? "Fjern knap" : "Fjern link"}
        </button>
      </fieldset>
    </section>
  );
}
