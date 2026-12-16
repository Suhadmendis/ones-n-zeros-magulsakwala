import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Seo from '../../components/Seo'
import { useContent } from '../../hooks/useContent.js'
import './Blog.css'

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function Blog() {
  const { locale, t } = useContent()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const url = locale === 'en' ? '/api/blog.php' : `/api/blog.php?locale=${locale}`
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((data) => {
        setPosts(data)
        setLoading(false)
      })
      .catch(() => {
        setError(true)
        setLoading(false)
      })
  }, [locale, retryCount])

  return (
    <>
      <Seo
        title="Sri Lankan Marriage &amp; Wedding Advice Blog"
        description="Advice on Sri Lankan marriage proposals, wedding traditions, and finding the right life partner. Guides for local families and diaspora."
        path="/blog"
      />
      <main className="blog-page">
        <div className="blog-page__hero">
          <h1>Sri Lankan Marriage &amp; Wedding Advice</h1>
          <p>Guides, wedding traditions, and tips on finding the right Sri Lankan marriage proposal.</p>
        </div>

        <div className="blog-page__content">
          {loading && (
            <div className="blog-page__spinner" aria-busy="true" aria-label="Loading" />
          )}
          {error && (
            <div className="blog-page__error">
              <p>{t('blog', 'errors', 'posts_load_failed')}</p>
              <button onClick={() => { setError(null); setLoading(true); setRetryCount((n) => n + 1) }} className="blog-page__retry">{t('blog', 'errors', 'retry')}</button>
            </div>
          )}
          {!loading && !error && posts.length === 0 && (
            <p className="blog-page__empty">{t('blog', 'errors', 'no_posts')}</p>
          )}

          {!loading && !error && posts.length > 0 && (
            <div className="blog-grid">
              {posts.map((post) => (
                <Link key={post.slug} to={`/blog/${post.slug}`} className="blog-card">
                  {post.featured_image_url && (
                    <div className="blog-card__image">
                      <img
                        src={post.featured_image_url}
                        alt={post.featured_image_alt || post.title}
                        width="800"
                        height="450"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div className="blog-card__body">
                    {post.category && (
                      <span className="blog-card__category">
                        {post.category.replace(/-/g, ' ')}
                      </span>
                    )}
                    <h2>{post.title}</h2>
                    {post.meta_description && (
                      <p className="blog-card__excerpt">{post.meta_description}</p>
                    )}
                    <div className="blog-card__meta">
                      <span>{post.author}</span>
                      {post.published_at && <span>{formatDate(post.published_at)}</span>}
                      {post.read_time_min && <span>{post.read_time_min} min read</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  )
}

export default Blog
