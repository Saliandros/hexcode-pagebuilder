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

export const buttonDefaults = {
  backgroundColor: "#414b57", textColor: "#ffffff",
  borderColor: "#252a31", borderWidth: 0, radius: 6,
  fontSize: 16, paddingX: 20, paddingY: 10,
};

export function createSection(parentId) {
  return { id: crypto.randomUUID(), parentId, type: "section", ...DEFAULT_SECTION_SETTINGS };
}

export function createImage(parentId) {
  return { id: crypto.randomUUID(), parentId, type: "image", attachmentId: null };
}

export function createText(parentId) {
  return { id: crypto.randomUUID(), parentId, type: "text", tag: "p", text: "Skriv din tekst her" };
}

export function createLinkOrButton(parentId, type) {
  return {
    id: crypto.randomUUID(), parentId, type, text: "Læs mere", url: "",
    ...(type === "button" ? buttonDefaults : {}),
  };
}

// Træk et kort ind → opret en sektion med billede, tekst og knap.
// Sektionen står først, så PHP kan finde dens ID, når det tjekker de tre parentId-felter.
export function createBasicCard(parentId) {
  const frame = {
    ...createSection(parentId),
    cardDesign: "basic",
    backgroundColor: "#ffffff",
    borderColor: "#d8dee6",
    borderWidth: 1,
    borderRadius: { topLeft: 16, topRight: 16, bottomRight: 16, bottomLeft: 16 },
    gap: 16,
  };
  return [
    frame,
    { ...createImage(frame.id), radius: 8, align: "center" },
    { ...createText(frame.id), text: "Skriv en kort beskrivelse her." },
    createLinkOrButton(frame.id, "button"),
  ];
}
