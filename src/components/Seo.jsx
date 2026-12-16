import { useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import {
  SITE_NAME,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_LOCALE,
  ALTERNATE_LOCALES,
  absoluteUrl,
} from '../seo/config.js'
import { webPageSchema } from '../seo/schema.js'
import { useContent } from '../hooks/useContent.js'

function Seo({
  title,
  description = DEFAULT_DESCRIPTION,
  path = '/',
  image = DEFAULT_OG_IMAGE,
  noindex = false,
  jsonLd = [],
}) {
  const { locale } = useContent()
  const lang = locale === 'si' ? 'si' : 'en'
  const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE
  const url = absoluteUrl(path)
  const pageSchema = webPageSchema({ path, title: fullTitle, description, lang })
  const schemas = [pageSchema, ...jsonLd]

  // index.html ships default SEO tags (marked data-static) for crawlers that
  // don't run JS. Once Helmet renders the per-page set, drop the defaults so
  // <head> holds exactly one description / canonical / og / twitter set.
  useEffect(() => {
    document.head.querySelectorAll('[data-static]').forEach((el) => el.remove())
  }, [])

  return (
    <Helmet>
      <html lang={lang} />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex ? (
        <meta name="robots" content="noindex,nofollow" />
      ) : (
        <meta name="robots" content="index,follow,max-image-preview:large" />
      )}

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content={DEFAULT_LOCALE} />
      {ALTERNATE_LOCALES.map((loc) => (
        <meta key={loc} property="og:locale:alternate" content={loc} />
      ))}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}
    </Helmet>
  )
}

export default Seo
