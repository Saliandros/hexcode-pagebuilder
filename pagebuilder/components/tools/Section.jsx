import React from "react";

// En sektion samler det indhold, der hører til samme del af siden.
export default function Section({ children, className, style }) {
  return <section className={className} style={style}>{children}</section>;
}
