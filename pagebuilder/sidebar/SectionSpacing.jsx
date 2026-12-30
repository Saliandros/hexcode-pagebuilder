import React from "react";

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

export default function SectionSpacing({ section, onChange }) {
  const { borderRadius, margin, padding } = section;

  // Ryd et felt → margin går tilbage til Auto. Afstand indeni og hjørner går tilbage til 0.
  function changeValue(property, fields, side, number) {
    const emptyValue = property === "margin" ? undefined : 0;
    const value = Number.isFinite(number) ? Math.max(0, number) : emptyValue;

    // Vælg Alle → giv alle fire felter samme værdi. Ellers behold de tre andre værdier.
    const nextValues = side === "all"
      ? Object.fromEntries(fields.map(([key]) => [key, value]))
      : { ...section[property], [side]: value };

    onChange({ [property]: nextValues });
  }

  return (
    <>
      {[
        ["borderRadius", "Hjørneradius", borderRadius, CORNERS, "Alle hjørner"],
        ["margin", "Margin", margin, SIDES, "Alle sider"],
        ["padding", "Padding", padding, SIDES, "Alle sider"],
      ].map(([property, label, values, fields, allLabel]) => {
        // Forskellige mål → vis “Blandet” i fællesfeltet, så det ikke viser én sides mål for alle.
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
                  onChange={(event) => changeValue(property, fields, side, event.target.valueAsNumber)}
                  className="min-w-0 rounded border border-slate-300 bg-white px-2 py-1"
                />
              </label>
            ))}
          </fieldset>
        );
      })}
    </>
  );
}
