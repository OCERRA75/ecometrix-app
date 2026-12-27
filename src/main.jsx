import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'
import './lib/i18n.js'
import App from './App.jsx'

// En producción se silencian los logs informativos (console.error se mantiene)
if (import.meta.env.PROD) {
  const noop = () => {}
  console.log = noop
  console.warn = noop
  console.info = noop
  console.debug = noop
}

// ── Verificar que no hay keys expuestas en el bundle ─────────────────────────
if (import.meta.env.DEV) {
  const forbidden = ['ANTHROPIC', 'SERVICE_ROLE', 'SECRET']
  Object.keys(import.meta.env).forEach(key => {
    if (forbidden.some(f => key.includes(f))) {
      console.error(`⚠️ SECURITY: Variable ${key} expuesta en el frontend. Muévela al backend.`)
    }
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
