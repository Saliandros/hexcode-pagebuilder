import React from "react";
import Toolbar from "./toolbar/Toolbar.jsx";
import EditorLayout from "./editor/EditorLayout.jsx";
import Sidebar from "./sidebar/Sidebar.jsx";
import useEditor from "./editor/useEditor.js";
import PagePreview from "./preview/PagePreview.jsx";
import useSaveLayout from "./wordpress/useSaveLayout.js";

export default function App({
  pageTitle,
  previewUrl,
  returnUrl,
  initialSections,
  postId,
  saveUrl,
  saveNonce,
}) {
  // Tekst ændres i sidepanelet → useEditor opdaterer layoutet.
  // PagePreview viser ændringen med det samme. Først ved klik på Gem sender useSaveLayout den til WordPress.
  const editor = useEditor(initialSections);
  const { saveLayout, saveStatus, saveMessage } = useSaveLayout({
    sections: editor.sections,
    selectSection: editor.selectSection,
    postId,
    saveUrl,
    saveNonce,
  });

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Toolbar
        pageTitle={pageTitle}
        returnUrl={returnUrl}
        onSave={saveUrl ? saveLayout : undefined}
        saveStatus={saveStatus}
        saveMessage={saveMessage}
        onOpenGlobalSettings={editor.openGlobalSettings}
      />
      <EditorLayout
        isPanelOpen={editor.isPanelOpen}
        onToggle={editor.togglePanel}
        sidebar={<Sidebar editor={editor} />}
      >
        <PagePreview
          previewUrl={previewUrl}
          sections={editor.sections}
          selectedSectionId={editor.activePanel === "globalSettings" ? null : editor.selectedSection?.id ?? null}
          onAddSection={editor.addSection}
          onAddCard={editor.addCard}
          onAddText={editor.addText}
          onAddImage={editor.addImage}
          onAddLinkOrButton={editor.addLinkOrButton}
          onSelectSection={editor.selectSection}
        />
      </EditorLayout>
    </div>
  );
}
