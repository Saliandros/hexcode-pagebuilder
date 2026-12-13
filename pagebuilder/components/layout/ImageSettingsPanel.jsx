import React, { useEffect, useRef } from "react";

import SettingsPanelHeading from "./SettingsPanelHeading.jsx";

export default function ImageSettingsPanel({ element, onChange, onBack, onRemove }) {
  const mediaFrame = useRef(null);
  const hasMedia = typeof window.wp?.media === "function";

  useEffect(() => () => {
    mediaFrame.current?.remove();
    mediaFrame.current = null;
  }, []);

  function chooseImage() {
    if (!mediaFrame.current) {
      const frame = window.wp.media({
        title: "Vælg eller upload et billede",
        button: { text: "Vælg billede" },
        library: { type: "image" },
        multiple: false,
      });
      frame.on("select", () => {
        const selected = frame.state().get("selection").first();
        if (!selected) return;
        const image = selected.toJSON();
        onChange({
          attachmentId: image.id,
          previewUrl: image.sizes?.large?.url ?? image.url,
          mediaAlt: image.alt ?? "",
          alt: image.id === element.attachmentId ? element.alt : null,
        });
      });
      mediaFrame.current = frame;
    }
    mediaFrame.current.open();
  }

  return (
    <aside aria-labelledby="image-settings-heading" className="bg-[#faf5ff] p-4">
      <SettingsPanelHeading id="image-settings-heading" title="Billedindstillinger" onBack={onBack} />
      <div className="mt-5 border-t border-purple-200 pt-4">
        <button
          type="button"
          disabled={!hasMedia}
          onClick={chooseImage}
          className="rounded-md bg-[#414b57] px-3 py-2 text-sm text-white hover:bg-[#556170] disabled:opacity-50"
        >
          Åbn mediebibliotek
        </button>
        {!hasMedia && (
          <p className="mt-2 text-xs">Kræver WordPress og adgang til at uploade filer.</p>
        )}
      </div>
      <div className="mt-4 grid gap-4 text-sm">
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
          {element.alt != null && (
            <button type="button" className="mt-1 text-xs underline" onClick={() => onChange({ alt: null })}>
              Brug mediebibliotekets tekst
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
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
        </div>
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
      </div>
      <button type="button" onClick={onRemove} className="mt-4 block text-sm text-red-700 underline">
        Fjern billede fra siden
      </button>
    </aside>
  );
}
