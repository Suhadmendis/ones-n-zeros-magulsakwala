import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import Sitemap from 'vite-plugin-sitemap'
import { visualizer } from 'rollup-plugin-visualizer'
import { PHONE_SCHEMA, SOCIAL_LINKS } from './src/constants/contact.js'

const SITE_URL = 'https://magulsakwala.lk'

/**
 * Vite plugin: at build time, fetches /api/content.php from the local PHP dev
 * server and injects the result as window.__INITIAL_CONTENT__ in the HTML <head>.
 * Googlebot (and other crawlers) will then see real content in the first HTML
 * payload without needing SSR.
 *
 * Requirements:
 *   - Run `php -S localhost:8000` before `npm run build` for the injection to
 *     succeed. If the server is not running the build continues without it and
 *     logs a warning.
 *   - No extra npm packages — uses the global `fetch` available in Node 18+.
 */
function injectInitialContent() {
  return {
    name: 'inject-initial-content',
    async transformIndexHtml(html, ctx) {
      // Only run during production build, not dev server
      if (!ctx.bundle) return html

      let data
      try {
        const res = await fetch('http://localhost:8000/api/content.php', {
          signal: AbortSignal.timeout(5000),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        data = await res.json()
      } catch (err) {
        console.warn(
          `[inject-initial-content] Could not fetch /api/content.php — ` +
          `Googlebot will not see pre-rendered content in this build. ` +
          `Start the PHP dev server before building to enable this. (${err.message})`
        )
        return html
      }

      const scriptTag =
        `<script>window.__INITIAL_CONTENT__ = ${JSON.stringify(data)};</script>`

      // Inject as the very first child of <head> so it's available before
      // any other scripts execute.
      return html.replace('<head>', `<head>\n    ${scriptTag}`)
    },
  }
}

/**
 * Fills contact placeholders in index.html (static JSON-LD) from
 * src/constants/contact.js, so contact details live in one file.
 */
function injectContactConstants() {
  const tokens = {
    '%CONTACT_PHONE_SCHEMA%': PHONE_SCHEMA,
    '%SOCIAL_FACEBOOK%': SOCIAL_LINKS.facebook,
    '%SOCIAL_INSTAGRAM%': SOCIAL_LINKS.instagram,
  }
  return {
    name: 'inject-contact-constants',
    transformIndexHtml(html) {
      return Object.entries(tokens).reduce((out, [token, value]) => out.replaceAll(token, value), html)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    injectContactConstants(),
    injectInitialContent(),
    Sitemap({
      hostname: SITE_URL,
      dynamicRoutes: [
        '/how-it-works',
        '/register',
        '/privacy-trust',
        '/contact-faq',
        '/blog',
      ],
      exclude: ['/thank-you', '/sign-in', '/sign-up'],
      changefreq: 'weekly',
      priority: {
        '/': 1.0,
        '/register': 0.9,
        '/how-it-works': 0.8,
        '/blog': 0.7,
        '/privacy-trust': 0.6,
        '/contact-faq': 0.6,
      },
    }),
    visualizer({
      // Outside dist/ so it isn't deployed or picked up by the sitemap plugin
      filename: 'bundle-stats.html',
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('/react-router') || id.includes('/react-dom/') || /\/react\//.test(id))
            return 'vendor-react'
          if (id.includes('@react-oauth')) return 'vendor-oauth'
          if (id.includes('react-helmet-async')) return 'vendor-helmet'
        },
      },
    },
  },
  server: {
    proxy: {
      // run `php -S localhost:8000` from the repo root for local API testing
      '/api': 'http://localhost:8000',
    },
  },
})
