// Pre-renders the public pages after `vite build`, so search engines and link
// previews (WhatsApp, Facebook, X) get each page's own <title>, description,
// Open Graph tags and visible content without running JavaScript.
//
// Usage:   npm run build && npm run prerender
// Output:  dist/_prerender/<route>.html   (public/.htaccess serves these)
//
// How it works: serves dist/ with `vite preview`, opens each route in headless
// Chrome, waits for React to render, and saves the finished HTML. The saved
// SEO tags are marked data-static, so once the real app boots, Seo.jsx removes
// them and <head> keeps exactly one set.
//
// API calls during pre-render: GET /api/* requests are forwarded to
// PRERENDER_API_ORIGIN (default: the live site) so the blog list and content
// match production. Everything else (POSTs, me.php) is blocked.
//
// Browser: uses CHROME_PATH if set, else installed Google Chrome, else
// Playwright's bundled Chromium (`npx playwright install chromium`).

import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { preview } from 'vite'
import { chromium } from 'playwright'

export const ROUTES = ['/', '/how-it-works', '/register', '/privacy-trust', '/contact-faq', '/blog']

const ROOT = process.cwd()
const DIST = path.join(ROOT, 'dist')
const OUT_DIR = path.join(DIST, '_prerender')
const API_ORIGIN = (process.env.PRERENDER_API_ORIGIN ?? 'https://magulsakwala.lk').replace(/\/$/, '')

function outFile(route) {
  return path.join(OUT_DIR, route === '/' ? 'index.html' : `${route.slice(1)}.html`)
}

async function launchBrowser() {
  const attempts = []
  if (process.env.CHROME_PATH) attempts.push({ executablePath: process.env.CHROME_PATH })
  attempts.push({ channel: 'chrome' }, {})
  let lastError
  for (const opts of attempts) {
    try {
      return await chromium.launch(opts)
    } catch (err) {
      lastError = err
    }
  }
  throw new Error(
    'No browser available for pre-rendering. Install Google Chrome, set CHROME_PATH, ' +
      `or run \`npx playwright install chromium\`.\n${lastError?.message ?? ''}`,
  )
}

async function forwardApi(route) {
  const request = route.request()
  const url = new URL(request.url())
  const isReadOnly = request.method() === 'GET' && !url.pathname.endsWith('/me.php')
  if (!API_ORIGIN || !isReadOnly) return route.abort()
  try {
    const res = await fetch(`${API_ORIGIN}${url.pathname}${url.search}`, {
      signal: AbortSignal.timeout(10000),
    })
    return route.fulfill({
      status: res.status,
      contentType: res.headers.get('content-type') ?? 'application/json',
      body: Buffer.from(await res.arrayBuffer()),
    })
  } catch {
    return route.abort()
  }
}

// Runs inside the page once React has rendered.
function finalizeDocument() {
  const head = document.head

  // One <title>: the page's own. Helmet's is first in <head>, so
  // document.title already reflects it; drop the index.html default.
  const pageTitle = document.title
  document.querySelectorAll('title').forEach((el) => el.remove())
  const title = document.createElement('title')
  title.textContent = pageTitle
  title.setAttribute('data-static', '')
  head.prepend(title)

  // Page-specific SEO tags rendered by Seo.jsx: mark them so the live app
  // replaces them on boot instead of duplicating them.
  head
    .querySelectorAll(
      'meta[name="description"], meta[name="robots"], link[rel="canonical"], ' +
        'meta[property^="og:"], meta[name^="twitter:"], ' +
        'script[type="application/ld+json"]:not([data-keep])',
    )
    .forEach((el) => el.setAttribute('data-static', ''))

  // Scripts injected at runtime would load twice once the app boots.
  document
    .querySelectorAll('script[src*="accounts.google.com/gsi"], iframe')
    .forEach((el) => el.remove())

  // Lazy-loaded chunks are preloaded with the preview server's absolute URL;
  // make them root-relative so they resolve on the real domain.
  document.querySelectorAll('link[href^="' + location.origin + '"]').forEach((el) => {
    el.setAttribute('href', el.getAttribute('href').slice(location.origin.length))
  })

  document.documentElement.setAttribute('data-prerendered', '')
  return '<!doctype html>\n' + document.documentElement.outerHTML
}

async function main() {
  const server = await preview({
    root: ROOT,
    logLevel: 'warn',
    preview: { port: 4173, strictPort: false, open: false },
  })
  const baseUrl = server.resolvedUrls.local[0].replace(/\/$/, '')
  const browser = await launchBrowser()
  await mkdir(OUT_DIR, { recursive: true })

  let failed = 0
  try {
    for (const route of ROUTES) {
      const context = await browser.newContext({ locale: 'en-US' })
      const page = await context.newPage()
      await page.route('**/api/**', forwardApi)
      try {
        await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle', timeout: 30000 })
        await page.waitForSelector('main h1', { timeout: 15000 })
        // Let Helmet flush the page's <head> tags.
        await page.waitForFunction(() => document.querySelector('link[rel="canonical"]:not([data-static])'), null, { timeout: 5000 }).catch(() => {})
        // A page that rendered an error (e.g. the blog API was unreachable) is
        // skipped, so it's served as the normal app instead of indexing an error.
        if (await page.$('[class*="__error"], [role="alert"]')) {
          console.warn(`  ! ${route.padEnd(15)} skipped — page rendered an error state (check PRERENDER_API_ORIGIN)`)
          continue
        }
        const html = await page.evaluate(finalizeDocument)
        await writeFile(outFile(route), html, 'utf8')
        const title = await page.title()
        console.log(`  ✓ ${route.padEnd(15)} → ${path.relative(ROOT, outFile(route))}  (${title})`)
      } catch (err) {
        failed++
        console.error(`  ✗ ${route}: ${err.message.split('\n')[0]}`)
      } finally {
        await context.close()
      }
    }
  } finally {
    await browser.close()
    await new Promise((resolve) => server.httpServer.close(resolve))
  }

  if (failed) {
    console.error(`\nPre-render failed for ${failed} route(s).`)
    process.exit(1)
  }
  console.log('\nPre-rendering done.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
