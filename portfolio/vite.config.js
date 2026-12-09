import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resumeIndexPlugin } from './scripts/resume-index.mjs'

export default defineConfig({
  plugins: [react(), resumeIndexPlugin()],
})
