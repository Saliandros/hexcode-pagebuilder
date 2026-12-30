import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  build: {
    // Kør npm run build → gem de færdige filnavne i et manifest, så PHP kan finde dem.
    manifest: true,
  },
})