import React from "react";
import ToolList from "./ToolList.jsx";
import GlobalSettings from "./GlobalSettings.jsx";
import SectionSettings from "./SectionSettings.jsx";
import TextSettings from "./TextSettings.jsx";
import ImageSettings from "./ImageSettings.jsx";
import LinkAndButtonSettings from "./LinkAndButtonSettings.jsx";

export default function Sidebar({ editor }) {
  const {
    activePanel, selectedSection, sections, selectSection,
    updateSelectedSection, closeSectionSettings, removeSelectedElement,
  } = editor;

  if (activePanel === "globalSettings") {
    return <GlobalSettings onBack={editor.showTools} />;
  }
  if (!selectedSection) return <ToolList />;

  const controls = {
    onBack: closeSectionSettings,
    onRemove: removeSelectedElement,
  };

  // Vælg et tool på siden → activePanel afgør, hvilke indstillinger du ser.
  // Link og knap deler panel, så du kan skifte type samme sted.
  switch (activePanel) {
    case "linkSettings":
    case "buttonSettings":
      return (
        <LinkAndButtonSettings
          element={selectedSection}
          onTypeChange={editor.changeLinkType}
          onChange={updateSelectedSection}
          {...controls}
        />
      );
    case "imageSettings":
      return (
        <ImageSettings
          // Når vi vælger et andet billedfelt, ændres key, så React opretter et nyt panel med sin egen billedvælger.
          key={selectedSection.id}
          element={selectedSection}
          onChange={updateSelectedSection}
          {...controls}
        />
      );
    case "textSettings":
      return (
        <TextSettings
          element={selectedSection}
          onChange={updateSelectedSection}
          {...controls}
        />
      );
    case "sectionSettings":
      return (
        <SectionSettings
          section={selectedSection}
          cardElements={selectedSection.cardDesign && sections.filter((item) => item.parentId === selectedSection.id)}
          onSelectElement={selectSection}
          onChange={updateSelectedSection}
          {...controls}
        />
      );
    default:
      return <ToolList />;
  }
}
