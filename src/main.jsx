import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { ProgressProvider } from './context/ProgressContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { CatalogProvider } from './context/CatalogContext.jsx'
import { LanguageProvider } from './i18n/index.jsx'
import LanguageKeyed from './i18n/LanguageKeyed.jsx'
import InstallHint from './components/InstallHint.jsx'
import { registerServiceWorker, resumeWhereStopped } from './lib/pwa'

// Opened from the home screen: go back to the page the student was on.
resumeWhereStopped()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <CatalogProvider>
            <ProgressProvider>
              <LanguageKeyed>
                <App />
              </LanguageKeyed>
              <InstallHint />
            </ProgressProvider>
          </CatalogProvider>
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)

registerServiceWorker()
