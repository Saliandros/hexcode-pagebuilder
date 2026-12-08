import React from "react";
import { Settings } from "lucide-react";
import Section from "../tools/Section.jsx";

export default function PreviewCanvas({
  previewUrl,
  sections,
  selectedSectionId,
  onAddSection,
  onSelectSection,
}) {
  // Vis WordPress-siden kant til kant i previewets egen ramme.
  return (
    <main
      aria-label="Forhåndsvisning"
      className="relative min-h-72 min-w-0 bg-white"
    >
      {previewUrl ? (
        <iframe
          title="Forhåndsvisning af WordPress-siden"
          src={previewUrl}
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <div className="flex flex-col pb-6">
          {sections.map((section, index) => {
            const previousSection = sections[index - 1];
            const isSelected = section.id === selectedSectionId;
            // En sektion i fuld bredde støder op til naboen eller previewets top.
            const topSpacing = section.fullWidth || previousSection?.fullWidth
              ? ""
              : previousSection ? "mt-3" : "mt-6";

            return (
              <Section
                key={section.id}
                className={`group relative min-h-24 p-4 outline-1 -outline-offset-1
                  hover:outline-[#a704ec] focus-within:outline-[#a704ec] ${
                  section.fullWidth ? "" : "mx-6"
                } ${topSpacing} ${isSelected ? "outline-[#a704ec]" : "outline-transparent"}`}
                style={{
                  backgroundColor: `color-mix(in srgb, ${section.backgroundColor} ${section.backgroundOpacity}%, transparent)`,
                }}
              >
                <span>Section</span>
                <button
                  type="button"
                  onClick={() => onSelectSection(section.id)}
                  aria-label={`Indstillinger for sektion ${index + 1}`}
                  title="Sektionsindstillinger"
                  className={`absolute top-0 left-1/2 grid h-8 w-12 -translate-x-1/2
                    place-items-center rounded-b-md bg-[#414b57] text-white hover:bg-[#556170]
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a704ec]
                    ${isSelected ? "" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"}`}
                >
                  <Settings size={16} aria-hidden="true" />
                </button>
              </Section>
            );
          })}

          <div
            className={`mx-6 grid min-h-32 place-items-center border border-dashed border-slate-400 ${
              sections.length ? "mt-3" : "mt-6"
            }`}
            onDragOver={(event) => {
              if (event.dataTransfer.types.includes("application/x-hexcode-tool")) {
                event.preventDefault();
                event.dataTransfer.dropEffect = "copy";
              }
            }}
            onDrop={(event) => {
              event.preventDefault();

              if (event.dataTransfer.getData("application/x-hexcode-tool") === "section") {
                onAddSection();
              }
            }}
          >
            Træk en sektion hertil
          </div>
        </div>
      )}
    </main>
  );
}
