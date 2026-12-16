import Button from '../components/Button'
import Card from '../components/Card'
import Seo from '../components/Seo'
import { breadcrumbSchema, faqSchema } from '../seo/schema.js'
import { useContent } from '../hooks/useContent.js'
import { PHONE_DISPLAY, PHONE_HREF, whatsappHref } from '../constants/contact.js'
import './ContactFaq.css'

function ContactFaq() {
  const { t } = useContent()

  const faqs = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({
    key: `faq_${n}`,
    q: t('contact-faq', 'faqs', `q${n}`),
    a: t('contact-faq', 'faqs', `a${n}`),
  }))

  return (
    <>
      <Seo
        path="/contact-faq"
        title="Contact & FAQ"
        description="Contact Magul Sakwala and read answers to common questions about our Sri Lankan marriage-proposal service."
        jsonLd={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Contact & FAQ', path: '/contact-faq' },
          ]),
          faqSchema(faqs.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />
      <section className="cf-intro">
        <h1>{t('contact-faq', 'intro', 'heading')}</h1>
        <p>{t('contact-faq', 'intro', 'subtext')}</p>
      </section>

      <section className="cf-faqs">
        {faqs.map((item) => (
          <Card key={item.key} className="cf-card">
            <h2>{item.q}</h2>
            <p>{item.a}</p>
          </Card>
        ))}
      </section>

      <section className="cf-contact">
        <h2>{t('contact-faq', 'contact', 'heading')}</h2>
        <p>{t('contact-faq', 'contact', 'subtext')}</p>
        <div className="cf-contact-actions">
          <Button href={PHONE_HREF} variant="outline">
            {t('contact-faq', 'contact', 'call_cta')} {PHONE_DISPLAY}
          </Button>
          <a
            href={whatsappHref(t('global', 'whatsapp', 'prefill_message'))}
            className="cf-whatsapp-btn"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('global', 'whatsapp', 'button_label') || 'Chat on WhatsApp'}
          </a>
        </div>
      </section>
    </>
  )
}

export default ContactFaq
