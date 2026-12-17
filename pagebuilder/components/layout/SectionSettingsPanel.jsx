import React, { useId } from "react";
import SettingsPanelHeading from "./SettingsPanelHeading.jsx";
import { HexAlphaColorPicker, HexColorPicker } from "react-colorful";

const SIDES = [
  ["top", "Top"],
  ["right", "Højre"],
  ["bottom", "Bund"],
  ["left", "Venstre"],
];
const CORNERS = [
  ["topLeft", "Øverst til venstre"],
  ["topRight", "Øverst til højre"],
  ["bottomLeft", "Nederst til venstre"],
  ["bottomRight", "Nederst til højre"],
];

function ColorPickerField({ label, color, onChange, Picker, className = "", children }) {
  const pickerId = useId();

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span>{label}</span>
        <button
          type="button"
          popoverTarget={pickerId}
          aria-label={`Vælg ${label.toLowerCase()}`}
          className="h-8 w-10 cursor-pointer rounded border border-slate-400"
          style={{ backgroundColor: color }}
        />
      </div>
      <div
        id={pickerId}
        popover="auto"
        className="m-auto rounded-md border border-slate-200 bg-white p-3 shadow-lg [position-area:bottom_span-left]"
      >
        <Picker color={color} onChange={onChange} aria-label={label} />
        {children}
      </div>
    </div>
  );
}

export default function SectionSettingsPanel({
  cardDesign,
  cardElements,
  onSelectElement,
  onBack,
  onRemove,
  fullWidth,
  onFullWidthChange,
  columns,
  onColumnsChange,
  gap,
  onGapChange,
  backgroundColor,
  backgroundOpacity,
  onBackgroundChange,
  borderRadius,
  borderWidth,
  borderColor,
  onBorderChange,
  margin,
  padding,
  onSpacingChange,
}) {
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
      <SettingsPanelHeading id="section-settings-title" title={cardDesign ? "Card · Basic" : "Sektionsindstillinger"} onBack={onBack} />
      {cardDesign && (
        <div className="mt-4 grid gap-2 text-sm">
          <h3 className="font-semibold">Indhold</h3>
          {cardElements.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectElement(item.id, item.type)}
              className="rounded-md border border-purple-200 bg-white px-3 py-2 text-left hover:bg-purple-100"
            >
              {item.cardDesign ? "Card" : ({
                image: "Billede", text: "Tekst", button: "Knap (CTA)", link: "Tekstlink",
              }[item.type] ?? "Sektion")}
            </button>
          ))}
          <h3 className="mt-2 border-t border-purple-200 pt-4 font-semibold">Ramme</h3>
        </div>
      )}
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
      <label className="mt-4 flex items-center justify-between gap-3 text-sm">
        Gap (px)
        <input
          type="number"
          min={0}
          step={1}
          value={gap}
          onChange={(event) => {
            const value = event.currentTarget.valueAsNumber;
            if (Number.isSafeInteger(value) && value >= 0) {
              onGapChange(value);
            }
          }}
          className="w-16 rounded border border-slate-300 bg-white px-2 py-1"
        />
      </label>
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
                onBorderChange({ borderWidth: nextValue });
              }
            }}
            className="w-16 rounded border border-slate-300 bg-white px-2 py-1"
          />
        </label>
        <ColorPickerField
          label="Kantfarve"
          Picker={HexColorPicker}
          color={borderColor}
          onChange={(borderColor) => onBorderChange({ borderColor })}
        />
      </fieldset>
      {[
        ["borderRadius", "Hjørneradius", borderRadius, CORNERS, "Alle hjørner"],
        ["margin", "Margin", margin, SIDES, "Alle sider"],
        ["padding", "Padding", padding, SIDES, "Alle sider"],
      ].map(([property, label, values, fields, allLabel]) => {
        const firstValue = values[fields[0][0]];
        const isUniform = fields.every(([key]) => values[key] === firstValue);
        const uniformValue = isUniform ? firstValue : undefined;

        return (
          <fieldset
            key={property}
            className="mt-4 grid grid-cols-2 gap-2 text-sm"
          >
            <legend className="mb-1 font-medium">{label} (px)</legend>
            {[["all", allLabel], ...fields].map(([side, sideLabel]) => (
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
                        ? Object.fromEntries(fields.map(([key]) => [key, value]))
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
        {cardDesign ? "Fjern kort" : "Fjern sektion"}
      </button>
    </aside>
  );
}
