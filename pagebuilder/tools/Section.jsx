import React from "react";

// Placér tekst i en sektion → PagePreview sender teksten ind som children.
// Sektionen kan derfor også rumme billeder, knapper og andre sektioner.
export default function Section({ children, ...props }) {
  return <section {...props}>{children}</section>;
}
