import React from "react";
import { TEXT_TAGS } from "../tools/Text.jsx";
import SettingsHeading from "./SettingsHeading.jsx";

export default function TextSettings({ element, onChange, onBack, onRemove }) {
  return (
    <section aria-labelledby="text-settings-heading" className="bg-[#faf5ff] p-4">
      {/* Klik på tilbagepilen → onBack åbner kortets indstillinger eller listen over tools. */}
      <SettingsHeading id="text-settings-heading" title="Tekstindstillinger" onBack={onBack} />

      {/* Vælg fx H1 i stedet for P → samme tekst, men nu som hovedoverskrift.
          onChange sender det nye tag til useEditor. Text.jsx viser teksten med det valgte tag.
          assets/css/typography.css giver hvert tag samme standarder i editoren og på WordPress-siden.

          Tag    Skriftstørrelse    Tykkelse    Linjehøjde
          H1          40 px            700          1,15
          H2          32 px            700          1,20
          H3          28 px            700          1,25
          H4          24 px            600          1,30
          H5          20 px            600          1,35
          H6          18 px            600          1,40
          P           16 px            400          1,50

          Linjehøjde → skriftstørrelse gange tallet i sidste kolonne. H1 giver fx 40 × 1,15 = 46 px.
      */}
      <label className="mt-4 grid gap-1 text-sm">
        HTML-element
        <select
          value={element.tag}
          onChange={(event) => onChange({ tag: event.target.value })}
          className="rounded border border-slate-300 bg-white p-2"
        >
          {/* Menuen bruger samme liste som Text.jsx, så alle valgmuligheder kan vises i forhåndsvisningen. */}
          {TEXT_TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {tag.toUpperCase()}
            </option>
          ))}
        </select>
      </label>

      {/* Skriv i Indhold → onChange sender teksten til useEditor, så ændringen vises med det samme. */}
      <label className="mt-4 grid gap-1 text-sm">
        Indhold
        <textarea
          rows={5}
          value={element.text}
          onChange={(event) => onChange({ text: event.target.value })}
          className="rounded border border-slate-300 bg-white p-2"
        />
      </label>

      {/* Fjern tekst → onRemove fjerner hele tekstfeltet fra siden. Sektionen bliver stående. */}
      <button type="button" onClick={onRemove} className="mt-4 block text-sm text-red-700 underline">
        Fjern tekst
      </button>
    </section>
  );
}
