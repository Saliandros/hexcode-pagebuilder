import React from "react";

const colors = [
  ["backgroundColor", "Baggrundsfarve"],
  ["textColor", "Tekstfarve"],
  ["borderColor", "Kantfarve"],
];

// Mindste værdi i pixels → 0 fjerner fx kanten, men teksten skal være mindst 1 px.
const sizes = [
  ["borderWidth", "Kanttykkelse", 0],
  ["radius", "Hjørneradius", 0],
  ["fontSize", "Skriftstørrelse", 1],
  ["paddingX", "Vandret padding", 0],
  ["paddingY", "Lodret padding", 0],
];

export default function ButtonAppearance({ button, onChange }) {
  // Skriv et mål → opdater først knappen, når feltet indeholder et gyldigt heltal.
  function changeSize(key, input) {
    if (!input.validity.valid || !Number.isSafeInteger(input.valueAsNumber)) return;
    onChange({ [key]: input.valueAsNumber });
  }

  return (
    <fieldset className="grid gap-3 border-t border-purple-200 pt-3">
      <legend className="pr-2 font-semibold">Udseende</legend>

      {/* Vælg en farve → key afgør, om vi ændrer baggrunden, teksten eller kanten. */}
      {colors.map(([key, label]) => (
        <label key={key} className="flex items-center justify-between">
          {label}
          <input
            type="color"
            className="h-8 w-12 cursor-pointer"
            value={button[key]}
            onChange={(event) => onChange({ [key]: event.target.value })}
          />
        </label>
      ))}

      {/* Hvert mål får sit eget felt med den mindste tilladte værdi fra sizes. */}
      {sizes.map(([key, label, min]) => (
        <label key={key} className="grid grid-cols-[1fr_4.5rem] items-center gap-1 text-xs">
          {label} (px)
          <input
            type="number"
            min={min}
            className="min-w-0 w-full rounded border border-slate-300 bg-white p-2"
            value={button[key]}
            onChange={(event) => changeSize(key, event.target)}
          />
        </label>
      ))}
    </fieldset>
  );
}
