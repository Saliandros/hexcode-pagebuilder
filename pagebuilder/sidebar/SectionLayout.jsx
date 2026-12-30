import React from "react";

export default function SectionLayout({ section, onChange }) {
  // Kolonner og mellemrum skal være hele tal. Mindst én kolonne, men gerne 0 px mellem kolonnerne.
  function changeNumber(key, input) {
    if (input.validity.valid && Number.isSafeInteger(input.valueAsNumber)) {
      onChange({ [key]: input.valueAsNumber });
    }
  }

  return (
    <>
      {/* Slå Fuld bredde til → forhåndsvisningen bruger sidens bredde uden for temaets tekstspalte. */}
      <label className="mt-4 flex items-center justify-between gap-3 text-sm">
        Fuld bredde
        <input
          type="checkbox"
          role="switch"
          checked={section.fullWidth}
          onChange={(event) => onChange({ fullWidth: event.target.checked })}
          className="size-4 accent-[#a704ec]"
        />
      </label>
      <label className="mt-4 flex items-center justify-between gap-3 text-sm">
        Kolonner
        <input
          type="number"
          min={1}
          step={1}
          value={section.columns}
          onChange={(event) => changeNumber("columns", event.currentTarget)}
          className="w-16 rounded border border-slate-300 bg-white px-2 py-1"
        />
      </label>
      <label className="mt-4 flex items-center justify-between gap-3 text-sm">
        Gap (px)
        <input
          type="number"
          min={0}
          step={1}
          value={section.gap}
          onChange={(event) => changeNumber("gap", event.currentTarget)}
          className="w-16 rounded border border-slate-300 bg-white px-2 py-1"
        />
      </label>
    </>
  );
}
