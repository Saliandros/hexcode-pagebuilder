import React from "react";
import { createRoot } from "react-dom/client";
import App from "./app.jsx";
import "@fontsource-variable/montserrat";
import "./styles.css";

// WordPress lægger den valgte sides titel på monteringspunktet.
// Ved lokal udvikling uden WordPress bruges "Forside" som eksempel.
const editorElement = document.getElementById("hexcode-editor");
const pageTitle = editorElement.dataset.pageTitle ?? "Forside";

const previewUrl = editorElement.dataset.previewUrl;
const initialSections = JSON.parse(editorElement.dataset.sections ?? "[]");

createRoot(editorElement).render(
  <App
    pageTitle={pageTitle}
    previewUrl={previewUrl}
    returnUrl={editorElement.dataset.returnUrl}
    initialSections={initialSections}
    postId={editorElement.dataset.postId}
    saveUrl={editorElement.dataset.saveUrl}
    saveNonce={editorElement.dataset.saveNonce}
  />,
);
