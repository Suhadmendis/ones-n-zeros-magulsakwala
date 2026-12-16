import { useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import Badge from '../components/Badge'
import Button from '../components/Button'
import Card from '../components/Card'
import Seo from '../components/Seo'
import { serviceSchema } from '../seo/schema.js'
import heroImageLarge from '../assets/home/magulsakwala-home-banner-1672.webp'
import heroImageSmall from '../assets/home/magulsakwala-home-banner-960.webp'
import { useContent } from '../hooks/useContent.js'
import { PHONE_DISPLAY, PHONE_HREF, whatsappHref } from '../constants/contact.js'
import './Home.css'

function Home() {
  const { t } = useContent()
  const membersBody = t('home', 'members', 'body')

  useEffect(() => {
    const els = document.querySelectorAll('.js-reveal')
    if (!els.length) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced || !window.IntersectionObserver) {
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )

    els.forEach(el => {
      el.classList.add('reveal-ready')
      io.observe(el)
    })

    return () => io.disconnect()
  }, [])

  const heroSteps = ['step_1', 'step_2', 'step_3'].map((key) => ({
    key,
    label: t('home', 'hero', key),
  }))
  const trustPrinciples = [1, 2, 3].map((n) => ({
    key: `card_${n}`,
    title: t('home', 'trust', `card_${n}_title`),
    body: t('home', 'trust', `card_${n}_body`),
  }))

  return (
    <>
      <Helmet>
        <link
          rel="preload"
          as="image"
          href={heroImageLarge}
          imageSrcSet={`${heroImageSmall} 960w, ${heroImageLarge} 1672w`}
          imageSizes="100vw"
          type="image/webp"
        />
      </Helmet>
      <Seo
        path="/"
        description="Sri Lanka's private marriage proposal service — trusted, curated introductions for Sinhala, Tamil and English-speaking families. Your details stay private until you agree."
        jsonLd={[serviceSchema()]}
      />
      <section className="home-hero">
        <img
          className="home-hero-bg"
          src={heroImageLarge}
          srcSet={`${heroImageSmall} 960w, ${heroImageLarge} 1672w`}
          sizes="100vw"
          width={1672}
          height={941}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
        />
        <div className="home-hero-scrim" aria-hidden="true" />

        <div className="home-hero-card">
          <h1>{t('home', 'hero', 'headline')}</h1>
          <p>{t('home', 'hero', 'subtext')}</p>
          <div className="home-hero-cta-group">
            <Button to="/register">{t('home', 'hero', 'cta_register')}</Button>
            {t('home', 'hero', 'cta_free_note') && (
              <span className="home-hero-note">{t('home', 'hero', 'cta_free_note')}</span>
            )}
          </div>
        </div>

        <div className="home-hero-steps">
          <div className="home-hero-steps-label">
            <span className="home-hero-steps-eyebrow">{t('home', 'hero', 'eyebrow_steps')}</span>
            <p>{t('home', 'hero', 'steps_subtitle')}</p>
          </div>
          <ol className="home-hero-steps-list">
            {heroSteps.map((step, index) => (
              <li key={step.key}>
                <Badge>{index + 1}</Badge>
                <span>{step.label}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="home-welcome js-reveal">
        <div className="home-welcome-copy">
          <h2 className="home-welcome-greeting">{t('home', 'welcome', 'greeting')}</h2>
          <p className="home-welcome-lede">{t('home', 'welcome', 'lede')}</p>
          <p>{t('home', 'welcome', 'body')}</p>
          <Button to="/register" variant="outline">{t('home', 'welcome', 'cta')}</Button>
        </div>
        <div className="home-welcome-aside">
          <p>{t('home', 'welcome', 'aside_1')}</p>
          <p>{t('home', 'welcome', 'aside_2')}</p>
          <p>{t('home', 'welcome', 'aside_3')}</p>
        </div>
      </section>

      <section className="home-trust">
        <h2>{t('home', 'trust', 'heading')}</h2>
        <div className="home-trust-grid">
          {trustPrinciples.map((item, i) => (
            <Card key={item.key} className="js-reveal" style={{ '--reveal-delay': `${i * 80}ms` }}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="home-matchmaker js-reveal">
        <h2>{t('home', 'members', 'heading')}</h2>
        {membersBody && <p className="home-matchmaker-body">{membersBody}</p>}
        <div className="home-matchmaker-contact">
          <span className="home-matchmaker-contact-prompt">{t('home', 'members', 'contact_prompt')}</span>
          <a href={PHONE_HREF} className="home-matchmaker-phone">
            {PHONE_DISPLAY}
          </a>
          {t('home', 'members', 'contact_whatsapp') && (
            <a
              href={whatsappHref(t('global', 'whatsapp', 'prefill_message'))}
              className="home-matchmaker-whatsapp"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('home', 'members', 'contact_whatsapp')}
            </a>
          )}
        </div>
      </section>

      <section className="home-teaser js-reveal">
        <h2>{t('home', 'teaser', 'heading')}</h2>
        <p>{t('home', 'teaser', 'body')}</p>
        <Button to="/how-it-works" variant="outline">
          {t('home', 'teaser', 'cta')}
        </Button>
      </section>
    </>
  )
}

export default Home
