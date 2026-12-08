import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import EditorToolbar from "./components/layout/EditorToolbar.jsx";
import ElementPanel from "./components/layout/ElementPanel.jsx";
import PreviewCanvas from "./components/layout/PreviewCanvas.jsx";
import GlobalSettingsPanel from "./components/layout/GlobalSettingsPanel.jsx";

// App styrer pladsen til elementpanelet og forhåndsvisningen.
export default function App({ pageTitle, previewUrl, returnUrl }) {
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [activePanel, setActivePanel] = useState("elements");
  const PanelIcon = isPanelOpen ? ChevronLeft : ChevronRight;
  const panelLabel = isPanelOpen
    ? "Skjul sidepanelet"
    : "Vis sidepanelet";

  return (
    <div className="flex min-h-dvh flex-col">
      <EditorToolbar
        pageTitle={pageTitle}
        returnUrl={returnUrl}
        onOpenGlobalSettings={() => {
          setActivePanel("globalSettings");
          setIsPanelOpen(true);
        }}
      />

      {/* Gridet animerer panelets plads, så previewet udvider sig samtidig.
          Panelet bliver i DOM'en under animationen. Inert forhindrer fokus og klik, når det er lukket. */}
      <div
        className={`grid flex-1 grid-cols-1 grid-rows-[auto_1fr]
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
          className={`grid min-w-0 overflow-hidden transition-[grid-template-rows]
            duration-300 ease-in-out motion-reduce:transition-none md:grid-rows-1 ${
              isPanelOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
        >
          {/* Panelets indhold beholder sin bredde, mens kolonnen animeres. */}
          <div className="grid min-h-0 overflow-hidden">
            <div
              className={`grid md:w-64 md:motion-safe:transition-transform
                md:duration-300 md:ease-in-out ${
                  isPanelOpen ? "" : "md:-translate-x-full"
                }`}
            >
              {activePanel === "globalSettings" ? (
                <GlobalSettingsPanel
                  onBack={() => setActivePanel("elements")}
                />
              ) : (
                <ElementPanel />
              )}
            </div>
          </div>
        </div>

        <div className="relative grid min-w-0">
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
          <PreviewCanvas previewUrl={previewUrl} />
        </div>
      </div>
    </div>
  );
}
