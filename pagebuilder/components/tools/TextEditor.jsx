import React from "react";

export const TEXT_TAGS = ["h1", "h2", "h3", "h4", "h5", "h6", "p"];

export default function TextEditor({ tag = "p", text = "" }) {
  const Tag = TEXT_TAGS.includes(tag) ? tag : "p";

  return <Tag className="whitespace-pre-wrap wrap-break-word">{text}</Tag>;
}
