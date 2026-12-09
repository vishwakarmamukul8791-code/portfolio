import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import chat from './api/chat.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['GEMINI_API_KEY', 'GOOGLE_API_KEY', 'AI_GATEWAY_API_KEY'])
  for (const [name, value] of Object.entries(env)) process.env[name] ??= value
  function mountChat(server) {
    server.middlewares.use('/api/chat', chat)
  }
  return { plugins: [react(), { name: 'portfolio-chat', configureServer: mountChat, configurePreviewServer: mountChat }] }
})
