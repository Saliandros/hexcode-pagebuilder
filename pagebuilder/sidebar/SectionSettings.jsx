import React from "react";
import SettingsHeading from "./SettingsHeading.jsx";
import SectionLayout from "./SectionLayout.jsx";
import SectionAppearance from "./SectionAppearance.jsx";
import SectionSpacing from "./SectionSpacing.jsx";

export default function SectionSettings({
  section, cardElements, onSelectElement, onChange, onBack, onRemove,
}) {
  const { cardDesign } = section;

  return (
    <section
      aria-labelledby="section-settings-title"
      className="bg-[#faf5ff] p-4"
    >
      <SettingsHeading id="section-settings-title" title={cardDesign ? "Card · Basic" : "Sektionsindstillinger"} onBack={onBack} />

      {/* Åbn et kort → vælg fx billedet for at redigere det uden at ændre kortets ramme. */}
      {cardDesign && (
        <>
          <h3 className="mt-4 text-sm font-semibold">Indhold</h3>
          <ul className="mt-2 grid gap-2 text-sm">
            {cardElements.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelectElement(item.id, item.type)}
                  className="w-full rounded-md border border-purple-200 bg-white px-3 py-2 text-left hover:bg-purple-100"
                >
                  {item.cardDesign ? "Card" : ({
                    image: "Billede", text: "Tekst", button: "Knap (CTA)", link: "Tekstlink",
                  }[item.type] ?? "Sektion")}
                </button>
              </li>
            ))}
          </ul>
          <h3 className="mt-4 border-t border-purple-200 pt-4 text-sm font-semibold">Ramme</h3>
        </>
      )}

      {/* Kort og sektioner bruger samme indstillinger. Hvert panel sender kun de ændrede værdier. */}
      <SectionLayout section={section} onChange={onChange} />
      <SectionAppearance section={section} onChange={onChange} />
      <SectionSpacing section={section} onChange={onChange} />

      {/* Fjern en sektion → useEditor fjerner også alt indhold i den. */}
      <button
        type="button"
        onClick={onRemove}
        className="mt-4 text-sm text-red-700 underline"
      >
        {cardDesign ? "Fjern kort" : "Fjern sektion"}
      </button>
    </section>
  );
}
