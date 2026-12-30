import React from "react";

export const TEXT_TAGS = ["h1", "h2", "h3", "h4", "h5", "h6", "p"];

export default function Text({ tag = "p", text = "" }) {
  // Vælg H2 i sidepanelet → React viser teksten som en h2-overskrift.
  // Ukendt tag → brug et almindeligt afsnit, så teksten stadig vises.
  const Tag = TEXT_TAGS.includes(tag) ? tag : "p";

  return <Tag className="hexcode-text">{text}</Tag>;
}
