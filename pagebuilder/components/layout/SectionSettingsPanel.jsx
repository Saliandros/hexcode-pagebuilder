import React, { useId } from "react";
import { ArrowLeft } from "lucide-react";
import { HexAlphaColorPicker } from "react-colorful";

export default function SectionSettingsPanel({
  onBack,
  onRemove,
  fullWidth,
  onFullWidthChange,
  backgroundColor,
  backgroundOpacity,
  onBackgroundChange,
}) {
  const colorPickerId = useId();
  const alphaHex = Math.round((backgroundOpacity / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  const pickerColor = `${backgroundColor}${alphaHex}`;

  function changeBackground(color) {
    // Farvevælgeren samler RGB og alpha i én hex-værdi. Previewet bruger dem hver for sig.
    const alpha = color.length === 9 ? Number.parseInt(color.slice(7), 16) : 255;
    onBackgroundChange({
      backgroundColor: color.slice(0, 7),
      backgroundOpacity: Math.round((alpha / 255) * 100),
    });
  }

  return (
    <aside aria-labelledby="section-settings-title" className="bg-[#faf5ff] p-4">
      <div className="flex items-start justify-between gap-2">
        <h2 id="section-settings-title" className="text-sm font-semibold">
          Sektionsindstillinger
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
      <label className="mt-4 flex items-center justify-between gap-3 text-sm">
        Fuld bredde
        <input
          type="checkbox"
          role="switch"
          checked={fullWidth}
          onChange={(event) => onFullWidthChange(event.target.checked)}
          className="size-4 accent-[#a704ec]"
        />
      </label>
      <div className="mt-4 flex items-center justify-between gap-3 text-sm">
        <span>Baggrundsfarve</span>
        <button
          type="button"
          popoverTarget={colorPickerId}
          aria-label="Vælg baggrundsfarve og uigennemsigtighed"
          className="h-8 w-10 cursor-pointer rounded border border-slate-400"
          style={{ backgroundColor: pickerColor }}
        />
      </div>
      <div
        id={colorPickerId}
        popover="auto"
        className="m-auto rounded-md border border-slate-200 bg-white p-3 shadow-lg [position-area:bottom_span-left]"
      >
        <HexAlphaColorPicker
          color={pickerColor}
          onChange={changeBackground}
          aria-label="Baggrundsfarve og uigennemsigtighed"
        />
        <p className="mt-2 text-sm">Uigennemsigtighed · {backgroundOpacity} %</p>
      </div>
      <button type="button" onClick={onRemove} className="mt-4 text-sm text-red-700 underline">
        Fjern sektion
      </button>
    </aside>
  );
}
