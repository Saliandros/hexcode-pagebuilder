import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import EditorToolbar from "./components/layout/EditorToolbar.jsx";
import ElementPanel from "./components/layout/ElementPanel.jsx";
import PreviewCanvas from "./components/layout/PreviewCanvas.jsx";
import GlobalSettingsPanel from "./components/layout/GlobalSettingsPanel.jsx";
import SectionSettingsPanel from "./components/layout/SectionSettingsPanel.jsx";
import TextSettingsPanel from "./components/layout/TextSettingsPanel.jsx";
import ImageSettingsPanel from "./components/layout/ImageSettingsPanel.jsx";
import LinkAndButtonSettingsPanel, { isValidDestinationUrl } from "./components/layout/LinkAndButtonSettingsPanel.jsx";

const DEFAULT_SECTION_SETTINGS = {
  fullWidth: false,
  backgroundColor: "#faf5ff",
  backgroundOpacity: 100,
  columns: 1,
  gap: 0,
  borderRadius: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
  borderWidth: 0,
  borderColor: "#334155",
  margin: {},
  padding: { top: 16, right: 16, bottom: 16, left: 16 },
};

// App styrer pladsen til elementpanelet og forhåndsvisningen.
export default function App({
  pageTitle,
  previewUrl,
  returnUrl,
  initialSections,
  postId,
  saveUrl,
  saveNonce,
}) {
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [activePanel, setActivePanel] = useState("elements");
  const [sections, setSections] = useState(initialSections);
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [saveState, setSaveState] = useState({ status: "idle" });
  const selectedSection = sections.find(
    (section) => section.id === selectedSectionId,
  );

  const PanelIcon = isPanelOpen ? ChevronLeft : ChevronRight;
  const panelLabel = isPanelOpen ? "Skjul sidepanelet" : "Vis sidepanelet";
  const saveStatus =
    saveState.status === "saved" && saveState.sections !== sections
      ? "idle"
      : saveState.status;

  async function saveLayout() {
    if (!saveUrl || saveState.status === "saving") return;
    const invalid = sections.find((item) =>
      ["link", "button"].includes(item.type) && !isValidDestinationUrl(item.url),
    );
    if (invalid) {
      selectSection(invalid.id, invalid.type);
      setSaveState({ status: "error", message: "Ret den markerede webadresse før du gemmer." });
      return;
    }

    // Gem øjebliksbilledet fra klikket. Brugeren kan redigere videre imens.
    const submittedSections = sections;
    setSaveState({ status: "saving" });

    try {
      const response = await fetch(saveUrl, {
        method: "POST",
        body: new URLSearchParams({
          action: "hexcode_save_layout",
          post_id: postId,
          nonce: saveNonce,
          sections: JSON.stringify(submittedSections),
        }),
      });
      const result = await response.json();
      if (!response.ok || result?.success !== true) {
        setSaveState({ status: "error", message: result?.data?.message });
        return;
      }

      setSaveState({ status: "saved", sections: submittedSections });
    } catch {
      setSaveState({ status: "error" });
    }
  }

  function addLinkOrButton(parentId, type) {
    const id = crypto.randomUUID();
    const element = { id, parentId, type, text: "Læs mere", url: "" };
    if (type === "button") {
      Object.assign(element, {
        backgroundColor: "#414b57", textColor: "#ffffff",
        borderColor: "#252a31", borderWidth: 0, radius: 6,
        fontSize: 16, paddingX: 20, paddingY: 10,
      });
    }
    setSections((current) => [...current, element]);
    selectSection(id, type);
  }

  function addImage(parentId) {
    const id = crypto.randomUUID();
    const image = { id, parentId, type: "image", attachmentId: null };
    setSections((current) => [...current, image]);
    selectSection(id, "image");
  }

  function addText(parentId) {
    const element = {
      id: crypto.randomUUID(),
      parentId,
      type: "text",
      tag: "p",
      text: "Skriv din tekst her",
    };

    setSections((current) => [...current, element]);
  }

  function addSection(parentId = null) {
    const section = {
      id: crypto.randomUUID(),
      parentId,
      ...DEFAULT_SECTION_SETTINGS,
    };
    setSections((current) =>
      parentId === null || current.some((item) => item.id === parentId)
        ? [...current, section]
        : current,
    );
  }

  // Åbn indstillingerne for det element, der blev valgt i previewet.
  function selectSection(sectionId, type = "section") {
    setSelectedSectionId(sectionId);
    setActivePanel(`${type}Settings`);
    setIsPanelOpen(true);
  }

  function closeSectionSettings() {
    setSelectedSectionId(null);
    setActivePanel("elements");
  }

  function updateSelectedSection(settings) {
    setSections((current) =>
      current.map((section) =>
        section.id === selectedSectionId
          ? { ...section, ...settings }
          : section,
      ),
    );
  }

  function removeSelectedElement() {
    setSections((current) => {
      const byId = new Map(current.map((section) => [section.id, section]));

      // Fjern også undersektioner, så deres indhold ikke ender uden en forælder.
      return current.filter((section) => {
        let ancestor = section;
        while (ancestor) {
          if (ancestor.id === selectedSectionId) return false;
          ancestor = byId.get(ancestor.parentId);
        }
        return true;
      });
    });
    closeSectionSettings();
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <EditorToolbar
        pageTitle={pageTitle}
        returnUrl={returnUrl}
        onSave={saveUrl ? saveLayout : undefined}
        saveStatus={saveStatus}
        saveMessage={saveState.message}
        onOpenGlobalSettings={() => {
          setActivePanel("globalSettings");
          setIsPanelOpen(true);
        }}
      />

      {/* Gridet animerer panelets plads, så previewet udvider sig samtidig.
          Panelet bliver i DOM'en under animationen. Inert forhindrer fokus og klik, når det er lukket. */}
      <div
        className={`grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)]
          transition-[grid-template-columns] duration-300 ease-in-out
          motion-reduce:transition-none md:grid-rows-1 ${
            isPanelOpen
              ? "md:grid-cols-[16rem_minmax(0,1fr)]"
              : "md:grid-cols-[0px_minmax(0,1fr)]"
          }`}
      >
        <div
          id="editor-side-panel"
          inert={!isPanelOpen}
          className={`grid min-h-0 min-w-0 overflow-hidden transition-[grid-template-rows]
            duration-300 ease-in-out motion-reduce:transition-none md:grid-rows-1 ${
              isPanelOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
        >
          {/* Panelets indhold beholder sin bredde, mens kolonnen animeres. */}
          <div
            className={`grid max-h-[45dvh] min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain
              md:max-h-none md:w-64 md:motion-safe:transition-transform
              md:duration-300 md:ease-in-out ${
                isPanelOpen ? "" : "md:-translate-x-full"
              }`}
          >
            {activePanel === "globalSettings" ? (
              <GlobalSettingsPanel onBack={() => setActivePanel("elements")} />
            ) : ["linkSettings", "buttonSettings"].includes(activePanel) && selectedSection ? (
              <LinkAndButtonSettingsPanel
                element={selectedSection}
                onChange={updateSelectedSection}
                onBack={closeSectionSettings}
                onRemove={removeSelectedElement}
              />
            ) : activePanel === "imageSettings" && selectedSection?.type === "image" ? (
              <ImageSettingsPanel
                key={selectedSection.id}
                element={selectedSection}
                onChange={updateSelectedSection}
                onBack={closeSectionSettings}
                onRemove={removeSelectedElement}
              />
            ) : activePanel === "textSettings" && selectedSection?.type === "text" ? (
              <TextSettingsPanel
                element={selectedSection}
                onChange={updateSelectedSection}
                onBack={closeSectionSettings}
                onRemove={removeSelectedElement}
              />
            ) : activePanel === "sectionSettings" && selectedSection ? (
              <SectionSettingsPanel
                onBack={closeSectionSettings}
                onRemove={removeSelectedElement}
                fullWidth={selectedSection.fullWidth}
                onFullWidthChange={(fullWidth) =>
                  updateSelectedSection({ fullWidth })
                }
                columns={selectedSection.columns}
                onColumnsChange={(columns) =>
                  updateSelectedSection({ columns })
                }
                gap={selectedSection.gap}
                onGapChange={(gap) => updateSelectedSection({ gap })}
                backgroundColor={selectedSection.backgroundColor}
                backgroundOpacity={selectedSection.backgroundOpacity}
                onBackgroundChange={updateSelectedSection}
                borderRadius={selectedSection.borderRadius}
                borderWidth={selectedSection.borderWidth}
                borderColor={selectedSection.borderColor}
                onBorderChange={updateSelectedSection}
                margin={selectedSection.margin}
                padding={selectedSection.padding}
                onSpacingChange={updateSelectedSection}
              />
            ) : (
              <ElementPanel />
            )}
          </div>
        </div>

        <div className="relative grid min-h-0 min-w-0">
          {/* Håndtaget følger previewets venstre kant, når panelet skjules. */}
          <button
            type="button"
            aria-label={panelLabel}
            aria-expanded={isPanelOpen}
            aria-controls="editor-side-panel"
            title={panelLabel}
            onClick={() => setIsPanelOpen((open) => !open)}
            className="absolute top-1/2 left-0 z-10 grid h-11 w-4 -translate-y-1/2
              place-items-center rounded-r-lg bg-[#414b57] text-white hover:bg-[#556170]
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a704ec]"
          >
            <PanelIcon size={12} aria-hidden="true" />
          </button>
          <PreviewCanvas
            previewUrl={previewUrl}
            sections={sections}
            selectedSectionId={
              ["sectionSettings", "textSettings", "imageSettings", "linkSettings", "buttonSettings"].includes(activePanel) ? selectedSectionId : null
            }
            onAddSection={addSection}
            onAddText={addText}
            onAddImage={addImage}
            onAddLinkOrButton={addLinkOrButton}
            onSelectSection={selectSection}
          />
        </div>
      </div>
    </div>
  );
}
