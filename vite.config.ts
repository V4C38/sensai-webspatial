import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import WebSpatial from '@webspatial/vite-plugin'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), WebSpatial()],
})
