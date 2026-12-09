import React, { useId } from "react";
import { ArrowLeft } from "lucide-react";
import { HexAlphaColorPicker } from "react-colorful";

const SIDES = [
  ["top", "Top"],
  ["right", "Højre"],
  ["bottom", "Bund"],
  ["left", "Venstre"],
];
const SPACING_FIELDS = [["all", "Alle sider"], ...SIDES];

export default function SectionSettingsPanel({
  onBack,
  onRemove,
  fullWidth,
  onFullWidthChange,
  columns,
  onColumnsChange,
  backgroundColor,
  backgroundOpacity,
  onBackgroundChange,
  margin,
  padding,
  onSpacingChange,
}) {
  const colorPickerId = useId();
  const alphaHex = Math.round((backgroundOpacity / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  const pickerColor = `${backgroundColor}${alphaHex}`;

  function changeBackground(color) {
    // Farvevælgeren samler RGB og alpha i én hex-værdi. Previewet bruger dem hver for sig.
    const alpha =
      color.length === 9 ? Number.parseInt(color.slice(7), 16) : 255;
    onBackgroundChange({
      backgroundColor: color.slice(0, 7),
      backgroundOpacity: Math.round((alpha / 255) * 100),
    });
  }

  return (
    <aside
      aria-labelledby="section-settings-title"
      className="bg-[#faf5ff] p-4"
    >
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
      <label className="mt-4 flex items-center justify-between gap-3 text-sm">
        Kolonner
        <input
          type="number"
          min={1}
          step={1}
          value={columns}
          onChange={(event) => {
            const value = event.currentTarget.valueAsNumber;

            if (Number.isSafeInteger(value) && value >= 1) {
              onColumnsChange(value);
            }
          }}
          className="w-16 rounded border border-slate-300 bg-white px-2 py-1"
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
        <p className="mt-2 text-sm">
          Uigennemsigtighed · {backgroundOpacity} %
        </p>
      </div>
      {[
        ["margin", "Margin", margin],
        ["padding", "Padding", padding],
      ].map(([property, label, values]) => {
        const isUniform = SIDES.every(([side]) => values[side] === values.top);
        const uniformValue = isUniform ? values.top : undefined;

        return (
          <fieldset
            key={property}
            className="mt-4 grid grid-cols-2 gap-2 text-sm"
          >
            <legend className="mb-1 font-medium">{label} (px)</legend>
            {SPACING_FIELDS.map(([side, sideLabel]) => (
              <label
                key={side}
                className={`grid min-w-0 gap-1 ${side === "all" ? "col-span-2" : ""}`}
              >
                {sideLabel}
                <input
                  type="number"
                  min={0}
                  value={(side === "all" ? uniformValue : values[side]) ?? ""}
                  placeholder={
                    side === "all" && !isUniform ? "Blandet" : "Auto"
                  }
                  onChange={(event) => {
                    const { valueAsNumber } = event.target;
                    const value = Number.isFinite(valueAsNumber)
                      ? Math.max(0, valueAsNumber)
                      : property === "margin"
                        ? undefined
                        : 0;
                    const nextValues =
                      side === "all"
                        ? {
                            top: value,
                            right: value,
                            bottom: value,
                            left: value,
                          }
                        : { ...values, [side]: value };
                    onSpacingChange({ [property]: nextValues });
                  }}
                  className="min-w-0 rounded border border-slate-300 bg-white px-2 py-1"
                />
              </label>
            ))}
          </fieldset>
        );
      })}
      <button
        type="button"
        onClick={onRemove}
        className="mt-4 text-sm text-red-700 underline"
      >
        Fjern sektion
      </button>
    </aside>
  );
}
