import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import Seo from '../../components/Seo'
import { useContent } from '../../hooks/useContent.js'
import './BlogPost.css'

const MAX_SECTIONS = 40

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function BlogPost() {
  const { slug } = useParams()
  const { locale } = useContent()
  // One result object per request, tagged with the slug+locale it belongs to.
  // "Loading" is derived (result is for a different request), so the effect
  // never has to reset state synchronously — it only sets state when the fetch
  // settles. Stale responses are aborted on slug/locale change.
  const requestKey = `${slug}|${locale}`
  const [result, setResult] = useState({ key: null, status: 'loading', post: null })

  useEffect(() => {
    const key = `${slug}|${locale}`
    const controller = new AbortController()
    const params = new URLSearchParams({ slug })
    if (locale !== 'en') params.set('locale', locale)

    fetch(`/api/blog.php?${params}`, { signal: controller.signal })
      .then((r) => {
        if (r.status === 404) return { status: 'notFound', post: null }
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json().then((data) => ({ status: 'ok', post: data }))
      })
      .then((res) => setResult({ key, ...res }))
      .catch((err) => {
        if (err.name !== 'AbortError') setResult({ key, status: 'error', post: null })
      })

    return () => controller.abort()
  }, [slug, locale])

  const loading = result.key !== requestKey
  const notFound = !loading && result.status === 'notFound'
  const error = !loading && result.status === 'error'
  const post = result.post

  if (loading) {
    return (
      <div className="blog-post__spinner-wrap">
        <div className="blog-post__spinner" aria-busy="true" aria-label="Loading" />
      </div>
    )
  }

  if (notFound) {
    return (
      <main className="blog-post blog-post--message">
        <h1>Post not found</h1>
        <Link to="/blog">← Back to Blog</Link>
      </main>
    )
  }

  if (error) {
    return (
      <main className="blog-post blog-post--message">
        <p>Failed to load post.</p>
        <Link to="/blog">← Back to Blog</Link>
      </main>
    )
  }

  const sections = []
  for (let i = 1; i <= MAX_SECTIONS; i++) {
    const h = post[`heading_${i}`]
    const p = post[`para_${i}`]
    if (h || p) sections.push({ heading: h, para: p, key: i })
  }

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.meta_description || '',
    author: { '@type': 'Person', name: post.author },
    datePublished: post.published_at,
    keywords: post.seo_keywords || '',
    ...(post.featured_image_url && { image: post.featured_image_url }),
  }

  return (
    <>
      <Seo
        title={post.title}
        description={post.meta_description || ''}
        path={`/blog/${post.slug}`}
        image={post.featured_image_url || undefined}
        jsonLd={[articleSchema]}
      />
      <main className="blog-post">
        <div className="blog-post__inner">
          <Link to="/blog" className="blog-post__back">← Blog</Link>

          {post.category && (
            <span className="blog-post__category">
              {post.category.replace(/-/g, ' ')}
            </span>
          )}

          <h1>{post.title}</h1>

          <div className="blog-post__meta">
            <span>{post.author}</span>
            {post.published_at && <span>{formatDate(post.published_at)}</span>}
            {post.read_time_min && <span>{post.read_time_min} min read</span>}
          </div>

          {post.featured_image_url && (
            <div className="blog-post__hero-image">
              <img
                src={post.featured_image_url}
                alt={post.featured_image_alt || post.title}
                width="1200"
                height="675"
                loading="lazy"
              />
            </div>
          )}

          {post.intro && <p className="blog-post__intro">{post.intro}</p>}

          <div className="blog-post__body">
            {sections.map(({ heading, para, key }) => (
              <section key={key} className="blog-post__section">
                {heading && <h2>{heading}</h2>}
                {para && <p>{para}</p>}
              </section>
            ))}
          </div>

          <div className="blog-post__footer">
            <Link to="/blog" className="blog-post__back">← Back to Blog</Link>
          </div>
        </div>
      </main>
    </>
  )
}

export default BlogPost
