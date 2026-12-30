import { useState } from "react";
import {
  buttonDefaults,
  createBasicCard,
  createImage,
  createLinkOrButton,
  createSection,
  createText,
} from "../tools/createTools.js";

export default function useEditor(initialSections) {
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [activePanel, setActivePanel] = useState("tools");
  const [sections, setSections] = useState(initialSections);
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  // Vi bruger ID’et til at finde det, du har valgt. Så viser panelet altid de nyeste værdier.
  const selectedSection = sections.find(
    (section) => section.id === selectedSectionId,
  );

  function togglePanel() {
    setIsPanelOpen((open) => !open);
  }

  function openGlobalSettings() {
    setActivePanel("globalSettings");
    setIsPanelOpen(true);
  }

  function showTools() {
    setSelectedSectionId(null);
    setActivePanel("tools");
  }

  function addCard(parentId) {
    const card = createBasicCard(parentId);
    setSections((current) => [...current, ...card]);
    selectSection(card[0].id);
  }

  function addLinkOrButton(parentId, type) {
    const element = createLinkOrButton(parentId, type);
    setSections((current) => [...current, element]);
    selectSection(element.id, type);
  }

  function addImage(parentId) {
    const image = createImage(parentId);
    setSections((current) => [...current, image]);
    selectSection(image.id, "image");
  }

  function addText(parentId) {
    const element = createText(parentId);
    setSections((current) => [...current, element]);
  }

  function addSection(parentId = null) {
    const section = createSection(parentId);
    setSections((current) =>
      parentId === null || current.some((item) => item.id === parentId)
        ? [...current, section]
        : current,
    );
  }

  // Klik på et billede → ID vælger billedet, og typen “image” åbner imageSettings.
  function selectSection(sectionId, type = "section") {
    setSelectedSectionId(sectionId);
    setActivePanel(`${type}Settings`);
    setIsPanelOpen(true);
  }

  // Redigerer du et billede i et kort, går du tilbage til kortet, når du trykker på Tilbage.
  function closeSectionSettings() {
    const parentCard = sections.find((item) => item.id === selectedSection?.parentId && item.cardDesign);
    if (parentCard) {
      selectSection(parentCard.id);
      return;
    }
    showTools();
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

      // Slet et kort → fjern også billedet, teksten og knappen.
      // Følg parentId op gennem sektionerne, så indhold i undersektioner også kommer med.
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

  // Skift fra link til knap → læg knappens standarder ind først.
  // Linkets tekst og adresse sættes bagefter, så de bevares.
  function changeLinkType(type) {
    updateSelectedSection({ ...buttonDefaults, ...selectedSection, type });
    selectSection(selectedSection.id, type);
  }

  return {
    sections, selectedSection, activePanel, isPanelOpen,
    togglePanel, openGlobalSettings, showTools, closeSectionSettings,
    selectSection, updateSelectedSection, removeSelectedElement, changeLinkType,
    addSection, addCard, addText, addImage, addLinkOrButton,
  };
}
