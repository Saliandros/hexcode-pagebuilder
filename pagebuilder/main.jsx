import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './app.jsx'
import '@fontsource-variable/montserrat'
import './styles.css'

createRoot(document.getElementById('hexcode-editor')).render(<App />)