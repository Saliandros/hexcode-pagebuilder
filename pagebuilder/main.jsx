import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "@fontsource-variable/montserrat";
import "./styles.css";

// Åbn editoren fra WordPress → PHP lægger sidens oplysninger i data-felter på #hexcode-editor.
// Åbn lokalt uden WordPress → brug “Forside” og en tom liste, så editoren stadig kan starte.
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
