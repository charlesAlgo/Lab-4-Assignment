/**
 * main.jsx
 * Entry point. Mounts the app and wraps it in HashRouter – hash-based URLs
 * (e.g. /#/about) let page refreshes work on GitHub Pages, which has no
 * server-side routing.
 *
 * AuthProvider sits around the whole app so every page and the navbar share
 * one signed-in state (who the user is, and whether they are the admin).
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
// Self-hosted fonts (latin subset only, font-display: swap). Bundled with the
// app, so the first paint no longer waits on fonts.googleapis.com.
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
)
