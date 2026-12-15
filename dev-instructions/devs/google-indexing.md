# Google Indexing — Setup Guide

How to get magulsakwala.lk into Google search. Remove this file once the site is indexed.

As of 2026-12-05 Google had not indexed `magulsakwala.lk` (search showed the old `magulsakwala.com` and the Facebook page instead). A search on 2026-12-15 still returned no `magulsakwala.lk` pages.

**a. Set up Google Search Console**
- https://search.google.com/search-console → Add property → **URL prefix** → `https://magulsakwala.lk`
- Verify ownership: **HTML file** (upload to cPanel `public_html` next to `index.html`) or **DNS TXT record** at the domain registrar.

**b. Submit the sitemap**
- Search Console → **Sitemaps** → enter `sitemap.xml` → Submit.
- Covers `/`, `/how-it-works`, `/register`, `/privacy-trust`, `/contact-faq`, `/blog`.

**c. Request indexing for key pages**
- Search Console → **URL Inspection** → paste each URL → **Request Indexing**:
  - `https://magulsakwala.lk/`
  - `https://magulsakwala.lk/register`
  - `https://magulsakwala.lk/how-it-works`

**d. Monitor**
- First crawl can take 1–4 weeks. Check Search Console → **Pages** (coverage) for errors and **URL Inspection** for each page's status.
