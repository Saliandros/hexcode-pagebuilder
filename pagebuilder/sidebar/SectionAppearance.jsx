import React, { useId } from "react";
import { HexAlphaColorPicker, HexColorPicker } from "react-colorful";

function ColorPickerField({ label, color, onChange, Picker, className = "", children }) {
  // Klik på et farvefelt → hvert felt har sit eget ID, så kun den valgte farvevælger åbner.
  const pickerId = useId();

  return (
    <>
      <label className={`flex items-center justify-between gap-3 text-sm ${className}`}>
        <span>{label}</span>
        <button
          type="button"
          popoverTarget={pickerId}
          aria-label={`Vælg ${label.toLowerCase()}`}
          className="h-8 w-10 cursor-pointer rounded border border-slate-400"
          style={{ backgroundColor: color }}
        />
      </label>
      <div
        id={pickerId}
        popover="auto"
        className="m-auto rounded-md border border-slate-200 bg-white p-3 shadow-lg [position-area:bottom_span-left]"
      >
        <Picker color={color} onChange={onChange} aria-label={label} />
        {children}
      </div>
    </>
  );
}

export default function SectionAppearance({ section, onChange }) {
  const { backgroundColor, backgroundOpacity, borderWidth, borderColor } = section;

  // Åbn baggrundsfarven → farvevælgeren skal bruge farve og gennemsigtighed i én værdi.
  const alphaHex = Math.round((backgroundOpacity / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  const pickerColor = `${backgroundColor}${alphaHex}`;

  function changeBackground(color) {
    // Træk i skyderen for gennemsigtighed → farvevælgeren sender farve og gennemsigtighed samlet.
    // De sidste to tegn angiver, hvor dækkende farven er. Vi omregner værdien fra 0–255 til procent.
    const alpha =
      color.length === 9 ? Number.parseInt(color.slice(7), 16) : 255;
    onChange({
      backgroundColor: color.slice(0, 7),
      backgroundOpacity: Math.round((alpha / 255) * 100),
    });
  }

  return (
    <>
      <ColorPickerField
        label="Baggrundsfarve"
        Picker={HexAlphaColorPicker}
        color={pickerColor}
        onChange={changeBackground}
        className="mt-4"
      >
        <p className="mt-2 text-sm">
          Uigennemsigtighed · {backgroundOpacity} %
        </p>
      </ColorPickerField>

      {/* Sæt kanttykkelsen til 0 → skjul kanten, men behold den valgte farve. */}
      <fieldset className="mt-4 grid gap-2 text-sm">
        <legend className="mb-1 font-medium">Kant</legend>
        <label className="flex items-center justify-between gap-3">
          Kanttykkelse (px)
          <input
            type="number"
            min={0}
            step={1}
            value={borderWidth}
            onChange={(event) => {
              const nextValue = event.currentTarget.valueAsNumber;
              if (Number.isSafeInteger(nextValue) && nextValue >= 0) {
                onChange({ borderWidth: nextValue });
              }
            }}
            className="w-16 rounded border border-slate-300 bg-white px-2 py-1"
          />
        </label>
        <ColorPickerField
          label="Kantfarve"
          Picker={HexColorPicker}
          color={borderColor}
          onChange={(borderColor) => onChange({ borderColor })}
        />
      </fieldset>
    </>
  );
}
