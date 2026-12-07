import React from 'react'
import EditorToolbar from './components/layout/EditorToolbar.jsx'
import ElementPanel from './components/layout/ElementPanel.jsx'
import PreviewCanvas from './components/layout/PreviewCanvas.jsx'

// Samler genvejen til globale indstillinger og krydset tilbage til WordPress.
// I denne version er begge genveje en del af layoutet.
export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <EditorToolbar />

      <div className="grid flex-1 md:grid-cols-[16rem_minmax(0,1fr)]">
        <ElementPanel />
        <PreviewCanvas />
      </div>
    </div>
  )
}