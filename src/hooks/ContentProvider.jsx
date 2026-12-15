import { useEffect, useMemo, useState } from 'react'
import { ContentContext } from './ContentContext.js'
import fallbackContent from '../content-fallback.json'

const LOCALE_KEY = 'ms_locale'
const CONTENT_KEY = 'ms_content'

/**
 * Seed priority (highest → lowest):
 *   1. window.__INITIAL_CONTENT__ — injected at build time by the Vite plugin
 *      so Googlebot sees real content immediately; also used as the first
 *      render's data, skipping the network round-trip on the initial load.
 *   2. localStorage cache — stale data from a previous visit.
 *   3. null — triggers a fetch on mount.
 *
 * When __INITIAL_CONTENT__ is present we still do a background refresh after
 * the page has loaded so the client always ends up with the latest data.
 * We consume (delete) the global as soon as we've read it so subsequent
 * mounts (HMR, StrictMode double-invoke) don't re-seed from the same snapshot.
 */
function getInitialContent() {
  if (typeof window !== 'undefined' && window.__INITIAL_CONTENT__) {
    const data = window.__INITIAL_CONTENT__
    try { delete window.__INITIAL_CONTENT__ } catch { /* ignore */ }
    // Persist it so the localStorage path is also warm for subsequent loads
    try { localStorage.setItem(CONTENT_KEY, JSON.stringify(data)) } catch { /* ignore */ }
    return data
  }
  try {
    const cached = JSON.parse(localStorage.getItem(CONTENT_KEY))
    return cached || fallbackContent
  } catch { return fallbackContent }
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(getInitialContent)
  const [locale, setLocale] = useState(() => localStorage.getItem(LOCALE_KEY) || 'en')

  useEffect(() => {
    // If we seeded from __INITIAL_CONTENT__ the page is already crawlable, but
    // we still refresh in the background so the user sees up-to-date data.
    // If we have no content at all we need it immediately (show error on fail).
    fetch('/api/content.php')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        localStorage.setItem(CONTENT_KEY, JSON.stringify(data))
        setContent(data)
      })
      .catch((err) => {
        console.warn('content refresh failed, using fallback', err)
      })
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
    // Sinhala font is large — load it only when the Sinhala locale is active.
    if (locale === 'si' && !document.getElementById('font-noto-sinhala')) {
      const link = document.createElement('link')
      link.id = 'font-noto-sinhala'
      link.rel = 'stylesheet'
      link.href =
        'https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400;500;600;700&display=swap'
      document.head.appendChild(link)
    }
  }, [locale])

  const toggleLocale = () => {
    setLocale((prev) => {
      const next = prev === 'en' ? 'si' : 'en'
      localStorage.setItem(LOCALE_KEY, next)
      return next
    })
  }

  const t = useMemo(() => {
    return (page, section, key) => {
      const entry = content?.[page]?.[section]?.[key]
      if (!entry) return ''
      return (locale === 'si' && entry.si) ? entry.si : entry.en
    }
  }, [content, locale])

  const value = { content, locale, toggleLocale, t, ready: content !== null }

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}
