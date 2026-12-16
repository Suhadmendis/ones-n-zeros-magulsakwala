import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { ContentProvider } from './hooks/ContentProvider.jsx'
import { AuthProvider } from './hooks/AuthProvider.jsx'
import { reportVitals } from './seo/reportVitals.js'
import { preloadRoute } from './routePages.js'

if (import.meta.env.DEV && !import.meta.env.VITE_GOOGLE_CLIENT_ID) {
  console.warn('[Magul Sakwala] VITE_GOOGLE_CLIENT_ID is not set — Google Sign-In will not work.')
}

reportVitals()

// Load the current page's code before the first render, so the page appears
// in one go (no loading spinner swapped for the page → no layout shift), and a
// pre-rendered page isn't wiped and redrawn.
preloadRoute(window.location.pathname).then(() => createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <HelmetProvider>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ''}>
          <ContentProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </ContentProvider>
        </GoogleOAuthProvider>
      </HelmetProvider>
    </ErrorBoundary>
  </StrictMode>,
))
