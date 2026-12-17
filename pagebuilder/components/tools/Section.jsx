import React from "react";

// En sektion samler det indhold, der hører til samme del af siden.
export default function Section({ children, ...props }) {
  return <section {...props}>{children}</section>;
}
