import React from "react";

import useImagePicker from "../wordpress/useImagePicker.js";
import SettingsHeading from "./SettingsHeading.jsx";

export default function ImageSettings({ element, onChange, onBack, onRemove }) {
  // WordPress indlæser kun mediebiblioteket for brugere med rettigheden upload_files.
  const { isMediaLibraryAvailable, chooseImage } = useImagePicker(element, onChange);

  return (
    <section aria-labelledby="image-settings-heading" className="bg-[#faf5ff] p-4">

      {/* Øverst i sidepanelet → overskrift og pil tilbage til det forrige panel. */}
      <SettingsHeading id="image-settings-heading" title="Billedindstillinger" onBack={onBack} />

      {/* Åbn mediebibliotek → chooseImage åbner billedvælgeren i WordPress. */}
      <div className="mt-5 border-t border-purple-200 pt-4">
        <button
          type="button"
          disabled={!isMediaLibraryAvailable}
          onClick={chooseImage}
          className="rounded-md bg-[#414b57] px-3 py-2 text-sm text-white hover:bg-[#556170] disabled:opacity-50"
        >
          Åbn mediebibliotek
        </button>

        {/* Udkommenteret besked → knappen er stadig slået fra, hvis mediebiblioteket er utilgængeligt. */}
        {/* {!isMediaLibraryAvailable && (
          <p className="mt-2 text-xs">Mediebiblioteket er ikke tilgængeligt.</p>
        )} */}
      </div>

      {/* Billedindstillinger → onChange sender kun den ændrede værdi til useEditor. */}
      <fieldset className="mt-4 grid min-w-0 gap-4 text-sm">
        <legend className="sr-only">Billedegenskaber</legend>

        {/* Alternativ tekst → din tekst gælder kun her. Et tomt felt markerer billedet som dekorativt. */}
        <div>
          <label className="grid gap-1">
            Alternativ tekst
            <textarea
              rows={3}
              className="rounded border border-slate-300 bg-white p-2"
              value={element.alt ?? element.mediaAlt ?? ""}
              onChange={(event) => onChange({ alt: event.target.value })}
            />
          </label>
          <p className="mt-1 text-xs text-slate-600">Gælder kun her. Lad feltet stå tomt for et dekorativt billede.</p>

          {/* Brug mediebibliotekets tekst → null fjerner din egen tekst, så feltet viser mediaAlt igen. */}
          {element.alt != null && (
            <button type="button" className="mt-1 text-xs underline" onClick={() => onChange({ alt: null })}>
              Brug mediebibliotekets tekst
            </button>
          )}
        </div>

        {/* Bredde og højde → map opretter ét felt for hvert mål. Ryd feltet for at vælge Auto. */}
        <fieldset className="grid min-w-0 grid-cols-2 gap-2">
          <legend className="sr-only">Billedmål</legend>
          {[
            ["width", "Bredde"],
            ["height", "Højde"],
          ].map(([key, label]) => (
            <label key={key} className="grid min-w-0 gap-1">
              {label} (px)
              <input
                type="number" min="1" placeholder="Auto"
                className="min-w-0 rounded border border-slate-300 bg-white p-2"
                value={element[key] ?? ""}
                onChange={({ target }) => {
                  if (!target.value) onChange({ [key]: null });
                  else if (target.validity.valid && Number.isSafeInteger(target.valueAsNumber)) {
                    onChange({ [key]: target.valueAsNumber });
                  }
                }}
              />
            </label>
          ))}
          <p className="col-span-2 text-xs text-slate-600">
            Lad ét mål stå tomt for at bevare proportionerne. Med begge mål udfyldt beskæres billedet efter behov.
          </p>
        </fieldset>

        {/* Placering → align gemmer dit valg. aria-pressed markerer den valgte knap. */}
        <fieldset>
          <legend className="mb-1">Placering</legend>
          <div className="flex gap-1">
            {[["left", "Venstre"], ["center", "Center"], ["right", "Højre"]].map(([value, label]) => (
              <button
                key={value} type="button"
                aria-pressed={(element.align ?? "left") === value}
                onClick={() => onChange({ align: value })}
                className="flex-1 rounded border border-slate-300 bg-white py-2 text-xs aria-pressed:bg-[#414b57] aria-pressed:text-white"
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Afrundede hjørner → radius angives i pixels. Vælg 0 for skarpe hjørner. */}
        <label className="grid gap-1">
          Afrundede hjørner (px)
          <input
            type="number" min="0" placeholder="0"
            className="min-w-0 rounded border border-slate-300 bg-white p-2"
            value={element.radius ?? ""}
            onChange={({ target }) => {
              if (!target.value) onChange({ radius: null });
              else if (target.validity.valid && Number.isSafeInteger(target.valueAsNumber)) {
                onChange({ radius: target.valueAsNumber });
              }
            }}
          />
        </label>
      </fieldset>

      {/* Fjern billede fra siden → filen bliver i mediebiblioteket. */}
      <button type="button" onClick={onRemove} className="mt-4 block text-sm text-red-700 underline">
        Fjern billede fra siden
      </button>
    </section>
  );
}
