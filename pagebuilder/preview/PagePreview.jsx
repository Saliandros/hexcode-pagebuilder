import usePreviewFrame from "./usePreviewFrame.js";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Settings } from "lucide-react";
import Section from "../tools/Section.jsx";
import Text from "../tools/Text.jsx";
import Image from "../tools/Image.jsx";
import LinkAndButton from "../tools/LinkAndButton.jsx";

export default function PagePreview({
  previewUrl,
  sections,
  selectedSectionId,
  onAddSection,
  onAddCard,
  onAddText,
  onAddImage,
  onAddLinkOrButton,
  onSelectSection,
}) {
  const [dropTargetId, setDropTargetId] = useState(null);
  // Alt indhold ligger i én liste. Vi bruger parentId til at finde ud af, hvad der hører til hver sektion.
  // Hvis parentId er null, ligger indholdet direkte på siden.
  const sectionsByParent = new Map();
  for (const section of sections) {
    const parentId = section.parentId ?? null;
    const siblings = sectionsByParent.get(parentId) ?? [];
    siblings.push(section);
    sectionsByParent.set(parentId, siblings);
  }
  const rootSections = sectionsByParent.get(null) ?? [];
  const firstSectionIsFullWidth = rootSections[0]?.fullWidth === true;

  const { previewTarget, previewUnavailable, connectPreview } = usePreviewFrame(firstSectionIsFullWidth);

  // Træk hen over en sektion → preventDefault tillader, at du slipper dit tool her.
  // stopPropagation sikrer, at sektionen udenom ikke også bliver markeret.
  function handleDragOver(event, targetId) {
    if (!event.dataTransfer.types.includes("application/x-hexcode-tool"))
      return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "copy";
    setDropTargetId(targetId);
  }

  function handleDragLeave(event, targetId) {
    event.stopPropagation();
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setDropTargetId((current) => (current === targetId ? null : current));
  }

  // Slip et billede i en sektion → ToolList leverer typen “image”, og sektionens ID bliver parentId.
  function handleDrop(event, parentId) {
    const type = event.dataTransfer.getData("application/x-hexcode-tool");
    if (!["section", "card", "text", "image", "link", "button"].includes(type)) return;

    event.preventDefault();
    event.stopPropagation();
    setDropTargetId(null);

    if (type === "card") {
      onAddCard(parentId);
    } else if (type === "section") {
      onAddSection(parentId);
    } else if (parentId !== null && (type === "link" || type === "button")) {
      onAddLinkOrButton(parentId, type);
    } else if (parentId !== null && type === "image") {
      onAddImage(parentId);
    } else if (parentId !== null) {
      onAddText(parentId);
    }
  }

  // En sektion kan indeholde en anden sektion. Derfor kalder renderSections sig selv
  // for at vise indholdet i hver sektion, også når flere ligger inde i hinanden.
  function renderSections(siblings, parentNumber = "", inGrid = false) {
    return siblings.map((section, index) => {
      const isSelected = section.id === selectedSectionId;
      if (section.type === "link" || section.type === "button") {
        return (
          <LinkAndButton
            key={section.id}
            element={section}
            selected={isSelected}
            onSelect={() => onSelectSection(section.id, section.type)}
          />
        );
      }
      if (section.type === "image") {
        return (
          <Image
            key={section.id}
            image={section}
            selected={isSelected}
            onSelect={() => onSelectSection(section.id, "image")}
          />
        );
      }
      if (section.type === "text") {
        return (
          <div
            key={section.id}
            className={`group/text relative min-h-8 min-w-0 pr-9 ${
              isSelected ? "outline-1 outline-[#a704ec]" : ""
            }`}
          >
            <Text tag={section.tag} text={section.text} />
            <button
              type="button"
              aria-label="Rediger tekst"
              title="Rediger tekst"
              onClick={() => onSelectSection(section.id, "text")}
              className={`absolute top-0 right-0 grid size-8 place-items-center rounded-md
                bg-[#414b57] text-white hover:bg-[#556170]
                focus-visible:outline-2 focus-visible:outline-[#a704ec] ${
                  isSelected ? "" : "opacity-0 group-hover/text:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
                }`}
            >
              <Settings size={16} aria-hidden="true" />
            </button>
          </div>
        );
      }
      const previousSection = siblings[index - 1];
      const isDropTarget = section.id === dropTargetId;
      const children = sectionsByParent.get(section.id) ?? [];
      const sectionNumber = parentNumber
        ? `${parentNumber}.${index + 1}`
        : `${index + 1}`;
      const { fullWidth, margin, padding, columns = 1, gap = 0 } = section;
      const usePreviewWidth = fullWidth && !parentNumber;
      // En sektion i fuld bredde får ingen ekstra luft over sig.
      const topSpacing =
        inGrid || fullWidth || previousSection?.fullWidth
          ? "0px"
          : previousSection
            ? "0.75rem"
            : parentNumber
              ? "0px"
              : "1.5rem";
      const gutter = fullWidth || parentNumber ? "0px" : "1.5rem";
      const marginLeft = margin.left == null ? gutter : `${margin.left}px`;

      return (
        <Section
          key={section.id}
          onDragOver={(event) => handleDragOver(event, section.id)}
          onDragLeave={(event) => handleDragLeave(event, section.id)}
          onDrop={(event) => handleDrop(event, section.id)}
          className={`group relative box-border max-w-none outline-1 -outline-offset-1
            hover:outline-[#a704ec] focus-within:outline-[#a704ec]
            ${isSelected || isDropTarget ? "outline-[#a704ec]" : "outline-transparent"}`}
          style={{
            backgroundColor: `color-mix(in srgb, ${section.backgroundColor} ${section.backgroundOpacity}%, transparent)`,
            borderTopLeftRadius: section.borderRadius.topLeft,
            borderTopRightRadius: section.borderRadius.topRight,
            borderBottomRightRadius: section.borderRadius.bottomRight,
            borderBottomLeftRadius: section.borderRadius.bottomLeft,
            borderWidth: section.borderWidth,
            borderColor: section.borderColor,
            borderStyle: "solid",
            marginTop: margin.top == null ? topSpacing : `${margin.top}px`,
            marginRight: margin.right == null ? gutter : `${margin.right}px`,
            marginBottom: `${margin.bottom ?? 0}px`,
            marginLeft: usePreviewWidth
              ? `calc(var(--hexcode-preview-left, 0px) + ${marginLeft})`
              : marginLeft,
            width: usePreviewWidth
              ? `max(0px, calc(var(--hexcode-preview-width, 100%) - ${(margin.left ?? 0) + (margin.right ?? 0)}px))`
              : undefined,
            padding: `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`,
          }}
        >
          <div
            className={`grid min-h-16 min-w-0 outline-1 outline-dashed -outline-offset-1 ${
              isDropTarget
                ? "outline-[#a704ec] bg-purple-100/40"
                : isSelected
                  ? "outline-slate-400"
                  : "outline-transparent"
            }`}
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              gap,
              // Afstanden mellem hjælpelinjerne svarer til bredden på én kolonne plus mellemrummet.
              backgroundImage:
                (isSelected || isDropTarget) && columns > 1
                  ? "linear-gradient(to right, transparent calc(100% - 1px), #94a3b8 0)"
                  : undefined,
              backgroundSize: `calc((100% + ${gap}px) / ${columns}) 100%`,
            }}
          >
            {renderSections(children, sectionNumber, columns > 1 || gap > 0)}
          </div>
          <button
            type="button"
            onClick={() => onSelectSection(section.id)}
            aria-label={`Indstillinger for ${section.cardDesign ? "kort" : "sektion"} ${sectionNumber}`}
            title={section.cardDesign ? "Kortindstillinger" : "Sektionsindstillinger"}
            className={`absolute top-0 left-1/2 grid h-8 w-12 -translate-x-1/2
              place-items-center rounded-b-md bg-[#414b57] text-white hover:bg-[#556170]
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a704ec]
              ${isSelected ? "" : "opacity-0 [.group:hover:not(:has(section:hover))>&]:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"}`}
          >
            <Settings size={16} aria-hidden="true" />
          </button>
        </Section>
      );
    });
  }

  const sectionEditor = (
    <div className="flex flex-col pb-6">
      {renderSections(rootSections)}

      <p
        className={`mx-6 grid min-h-32 place-items-center border border-dashed border-slate-400 ${
          rootSections.length ? "mt-3" : "mt-6"
        }`}
        onDragOver={(event) => handleDragOver(event, null)}
        onDrop={(event) => handleDrop(event, null)}
      >
        Træk en sektion eller et kort hertil
      </p>
    </div>
  );

  return (
    <section
      aria-label="Forhåndsvisning"
      className="relative min-h-0 min-w-0 overflow-auto overscroll-contain bg-white"
    >
      {previewUrl ? (
        <>
          <iframe
            title="Forhåndsvisning af WordPress-siden"
            src={previewUrl}
            onLoad={connectPreview}
            className="absolute inset-0 h-full w-full border-0"
          />
          {previewUnavailable && (
            <p
              role="status"
              className="absolute inset-x-0 top-0 bg-white p-3 text-sm text-slate-800"
            >
              Hexcode kunne ikke finde et redigerbart indholdsområde i
              forhåndsvisningen.
            </p>
          )}
          {previewTarget &&
            // createPortal lader React vise det, du redigerer, inde på WordPress-siden i forhåndsvisningen.
            createPortal(
              <>
                {Array.from(
                  document.querySelectorAll("link[data-hexcode-editor-css]"),
                  (link) => (
                    <link key={link.href} rel="stylesheet" href={link.href} />
                  ),
                )}
                {sectionEditor}
              </>,
              previewTarget,
            )}
        </>
      ) : (
        sectionEditor
      )}
    </section>
  );
}
