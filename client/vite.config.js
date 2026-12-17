import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))

export default defineConfig(({ mode }) => {
  const { PORT } = loadEnv(mode, projectRoot, 'PORT')
  const backendTarget = `http://localhost:${PORT || '3000'}`

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': backendTarget,
        '/socket.io': { target: backendTarget, ws: true },
      },
    },
    test: { environment: 'jsdom', setupFiles: './src/test/setup.js' },
  }
})
