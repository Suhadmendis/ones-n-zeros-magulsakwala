import { useEffect, useId, useRef, useState } from 'react'
import { Link, useBlocker, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Card from '../components/Card'
import Seo from '../components/Seo'
import { breadcrumbSchema } from '../seo/schema.js'
import DatePicker from '../components/DatePicker'
import TimePicker from '../components/TimePicker'
import FileInput from '../components/FileInput'
import Select from '../components/Select'
import { validateRegistration } from '../utils/validation'
import { useContent } from '../hooks/useContent.js'
import './Register.css'

const STEPS = [
  { id: 'personal',    label: 'Personal',      fields: ['name', 'email', 'phone'] },
  { id: 'background',  label: 'Background',    fields: ['gender', 'dob', 'district'] },
  { id: 'matching',    label: 'Matching Info', fields: ['birthTime', 'photo'] },
  { id: 'terms',       label: 'Review',        fields: ['termsAccepted'] },
]

const initialForm = {
  name: '',
  email: '',
  phone: '',
  gender: '',
  dob: '',
  district: '',
  birthTime: '',
  photo: null,
  termsAccepted: false,
}

function Register() {
  const navigate = useNavigate()
  const { t, content } = useContent()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [terms, setTerms] = useState([])
  const [termsFailed, setTermsFailed] = useState(false)
  const [termsAttempt, setTermsAttempt] = useState(0)
  const [step, setStep] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef(null)
  const cardRef = useRef(null)

  const hasUnsavedData = !submitted && Object.entries(form).some(([key, val]) => {
    if (key === 'termsAccepted') return false
    if (key === 'photo') return val !== null
    return val !== ''
  })

  useEffect(() => {
    if (!hasUnsavedData) return
    const handler = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [hasUnsavedData])

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedData && currentLocation.pathname !== nextLocation.pathname
  )

  useEffect(() => {
    fetch('/api/terms.php', { cache: 'reload' })
      .then((r) => r.json())
      .then((data) => {
        if (!data.terms?.length) throw new Error('no terms')
        setTerms(data.terms)
      })
      .catch(() => setTermsFailed(true))
  }, [termsAttempt])

  const retryTerms = () => {
    setTermsFailed(false)
    setTermsAttempt((n) => n + 1)
  }
  const uid = useId()
  const fid = (name) => `${uid}-${name}`

  const districtEntries = Object.entries(content?.global?.districts || {})
  const districtValues = districtEntries.map(([, entry]) => entry.en)

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const setField = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const pad2 = (n) => String(n).padStart(2, '0')
  const now = new Date()
  const todayISO = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`

  const validateStep = (stepIndex) => {
    const normalized = { ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() }
    const allErrors = validateRegistration(normalized, { districts: districtValues })
    const stepFields = STEPS[stepIndex].fields
    const stepErrors = Object.fromEntries(
      Object.entries(allErrors).filter(([key]) => stepFields.includes(key))
    )
    return stepErrors
  }

  const scrollToTop = () => {
    requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const handleNext = () => {
    const stepErrors = validateStep(step)
    if (Object.keys(stepErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...stepErrors }))
      requestAnimationFrame(() => {
        const firstErr = formRef.current?.querySelector('.field-error')
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
      return
    }
    setErrors({})
    setStep((s) => s + 1)
    scrollToTop()
  }

  const handleBack = () => {
    setErrors({})
    setStep((s) => s - 1)
    scrollToTop()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const normalized = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    }
    const nextErrors = validateRegistration(normalized, { districts: districtValues })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      requestAnimationFrame(() => {
        const firstErr = formRef.current?.querySelector('.field-error')
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
      return
    }

    setSubmitting(true)
    try {
      const body = new FormData()
      Object.entries(normalized).forEach(([key, value]) => {
        if (key === 'termsAccepted') { body.append(key, value ? 'true' : 'false'); return }
        if (value !== null && value !== '') body.append(key, value)
      })

      const res = await fetch('/api/register.php', { method: 'POST', body })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setErrors(data.errors || { form: 'err_generic' })
        setSubmitting(false)
        return
      }

      setSubmitting(false)
      setSubmitted(true)
      navigate('/thank-you', { state: { submitted: true, id: data.id ?? null } })
    } catch {
      setErrors({ form: 'err_network' })
      setSubmitting(false)
    }
  }

  const errorText = (key) => (key ? t('register', 'form_errors', key) || t('register', 'form', key) : null)

  return (
    <>
      <Seo
        path="/register"
        title="Register Your Sri Lanka Marriage Proposal — Free"
        description="Submit your Sri Lankan marriage proposal privately with Magul Sakwala. Trusted introductions for Sinhala, Tamil and English-speaking families."
        jsonLd={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Register', path: '/register' },
          ]),
        ]}
      />
      <section className="register-section">
      <div className="register-intro">
        <h1>{t('register', 'intro', 'heading')}</h1>
        <p>{t('register', 'intro', 'subtext')}</p>
        {t('register', 'intro', 'time_estimate') && (
          <p className="register-intro-meta">{t('register', 'intro', 'time_estimate')}</p>
        )}
        {t('register', 'intro', 'family_note') && (
          <p className="register-intro-family">{t('register', 'intro', 'family_note')}</p>
        )}
      </div>

      <div className="register-layout">
        <div className="register-account-banner">
          Already have an account? <Link to="/sign-in">Sign in</Link>. <Link to="/sign-up">Create a free account</Link> to track your proposal — you can do this after submitting.
        </div>

        <div className="register-stepper" aria-label="Registration progress">
          {STEPS.map((s, i) => (
            <div
              key={s.id}
              className={`register-step${i < step ? ' is-done' : ''}${i === step ? ' is-active' : ''}`}
            >
              <div className="register-step-bubble" aria-hidden="true">
                {i < step ? (
                  <svg viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <span className="register-step-label">{s.label}</span>
            </div>
          ))}
          <div className="register-step-track">
            <div
              className="register-step-fill"
              style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        <div ref={cardRef}>
        <Card className="register-card">
          <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <p className="register-step-counter" aria-live="polite">
              Step {step + 1} of {STEPS.length} — {STEPS[step].label}
            </p>
            <p className="form-required-legend"><span aria-hidden="true">*</span> Required field</p>

            {step === 0 && (
              <>
                <label className="field" htmlFor={fid('name')}>
                  <span>{t('register', 'form', 'label_name')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
                  <input
                    id={fid('name')}
                    type="text"
                    value={form.name}
                    onChange={handleChange('name')}
                    autoComplete="name"
                    maxLength={80}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? fid('name-err') : undefined}
                  />
                  {errors.name && <span id={fid('name-err')} className="field-error">{errorText(errors.name)}</span>}
                </label>

                <label className="field" htmlFor={fid('email')}>
                  <span>{t('register', 'form', 'label_email')} <span className="field-optional">(optional)</span></span>
                  <input
                    id={fid('email')}
                    type="email"
                    value={form.email}
                    onChange={handleChange('email')}
                    autoComplete="email"
                    inputMode="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={254}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? fid('email-err') : fid('email-hint')}
                  />
                  <span id={fid('email-hint')} className="field-hint">For receiving updates — we will not share your email.</span>
                  {errors.email && <span id={fid('email-err')} className="field-error">{errorText(errors.email)}</span>}
                </label>

                <label className="field" htmlFor={fid('phone')}>
                  <span>{t('register', 'form', 'label_phone')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
                  <input
                    id={fid('phone')}
                    type="tel"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    autoComplete="tel"
                    inputMode="tel"
                    maxLength={20}
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? fid('phone-err') : fid('phone-hint')}
                  />
                  <span id={fid('phone-hint')} className="field-hint">
                    e.g. 0771234567 or +94771234567
                    {t('register', 'form', 'hint_phone_private') && (
                      <> — {t('register', 'form', 'hint_phone_private')}</>
                    )}
                  </span>
                  {errors.phone && <span id={fid('phone-err')} className="field-error">{errorText(errors.phone)}</span>}
                </label>
              </>
            )}

            {step === 1 && (
              <>
                <div className="field-row">
                  <label className="field" htmlFor={fid('gender')}>
                    <span>{t('register', 'form', 'label_gender')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
                    <Select
                      id={fid('gender')}
                      value={form.gender}
                      onChange={setField('gender')}
                      placeholder={t('register', 'form', 'option_select')}
                      invalid={!!errors.gender}
                      options={[
                        { value: 'female', label: t('register', 'form', 'option_female') },
                        { value: 'male', label: t('register', 'form', 'option_male') },
                      ]}
                    />
                    {errors.gender && <span className="field-error">{errorText(errors.gender)}</span>}
                  </label>

                  <label className="field" htmlFor={fid('dob')}>
                    <span>{t('register', 'form', 'label_dob')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
                    <DatePicker
                      id={fid('dob')}
                      value={form.dob}
                      onChange={setField('dob')}
                      invalid={!!errors.dob}
                      max={todayISO}
                    />
                    {errors.dob && <span className="field-error">{errorText(errors.dob)}</span>}
                  </label>
                </div>

                <label className="field" htmlFor={fid('district')}>
                  <span>{t('register', 'form', 'label_district')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
                  <Select
                    id={fid('district')}
                    value={form.district}
                    onChange={setField('district')}
                    placeholder={t('register', 'form', 'option_select')}
                    invalid={!!errors.district}
                    options={districtEntries.map(([key, entry]) => ({
                      value: entry.en,
                      label: t('global', 'districts', key),
                    }))}
                  />
                  {errors.district && <span className="field-error">{errorText(errors.district)}</span>}
                </label>
              </>
            )}

            {step === 2 && (
              <>
                <label className="field" htmlFor={fid('birthTime')}>
                  <span>{t('register', 'form', 'label_birth_time')}</span>
                  <TimePicker
                    id={fid('birthTime')}
                    value={form.birthTime}
                    onChange={setField('birthTime')}
                    invalid={!!errors.birthTime}
                  />
                  <span className="field-hint">Used for astrological compatibility matching. 24-hour format (e.g. 19:30 for 7:30 PM). Leave blank if unknown.</span>
                  {errors.birthTime && <span className="field-error">{errorText(errors.birthTime)}</span>}
                </label>

                <div className="field" role="group" aria-labelledby={fid('photo-lbl')}>
                  <span id={fid('photo-lbl')}>{t('register', 'form', 'label_photo')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
                  {t('register', 'form', 'hint_photo_why') && (
                    <span className="field-hint">{t('register', 'form', 'hint_photo_why')}</span>
                  )}
                  <FileInput
                    id={fid('photo')}
                    value={form.photo}
                    onChange={setField('photo')}
                    accept="image/jpeg,image/png,image/webp"
                    invalid={!!errors.photo}
                    emptyLabel={t('register', 'form', 'photo_upload_label') || 'Upload photo'}
                    hint={t('register', 'form', 'photo_upload_hint') || 'JPG, PNG or WebP, up to 5 MB'}
                  />
                  {t('register', 'form', 'hint_photo_later') && (
                    <span className="field-hint">{t('register', 'form', 'hint_photo_later')}</span>
                  )}
                  {errors.photo && <span className="field-error">{errorText(errors.photo)}</span>}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                {terms.length === 0 && (termsFailed ? (
                  <div role="alert">
                    <p className="field-error">We could not load the terms, so you cannot submit yet. Check your connection and try again.</p>
                    <button type="button" className="register-back-btn" onClick={retryTerms}>Try again</button>
                  </div>
                ) : (
                  <p className="field-hint" role="status">Loading terms…</p>
                ))}
                {terms.length > 0 && (
                  <div className="terms-block">
                    <p className="terms-heading">
                      {t('register', 'form', 'terms_heading')}
                    </p>
                    <ol className="terms-list">
                      {terms.map((term) => (
                        <li key={term.id}>
                          <span className="terms-en">{term.content_en}</span>
                          {term.content_si && (
                            <span className="terms-si">{term.content_si}</span>
                          )}
                        </li>
                      ))}
                    </ol>
                    <label className={`terms-checkbox-label${errors.termsAccepted ? ' is-invalid' : ''}`}>
                      <input
                        type="checkbox"
                        checked={form.termsAccepted}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, termsAccepted: e.target.checked }))
                          if (errors.termsAccepted) setErrors((prev) => ({ ...prev, termsAccepted: undefined }))
                        }}
                      />
                      <span>
                        {t('register', 'form', 'terms_agree')}
                      </span>
                    </label>
                    {errors.termsAccepted && (
                      <span className="field-error">
                        {t('register', 'form', 'terms_agree_error')}
                      </span>
                    )}
                  </div>
                )}
                {errors.form && <p className="field-error" role="alert">{errorText(errors.form)}</p>}
              </>
            )}

            <div className="register-step-nav">
              {step > 0 && (
                <button type="button" className="register-back-btn" onClick={handleBack}>
                  ← Back
                </button>
              )}
              {step < STEPS.length - 1 ? (
                <Button type="button" onClick={handleNext}>
                  Continue →
                </Button>
              ) : (
                <Button type="submit" disabled={submitting || terms.length === 0}>
                  {submitting ? (t('register', 'form', 'btn_submitting') || 'Submitting…') : (t('register', 'form', 'btn_submit') || 'Submit')}
                </Button>
              )}
            </div>
          </form>
        </Card>
        </div>
      </div>
    </section>

    {blocker.state === 'blocked' && (
      <div className="register-nav-blocker" role="alertdialog" aria-modal="true" aria-label="Leave page?">
        <p>You have unsaved progress. If you leave now, your details will be lost.</p>
        <div className="register-nav-blocker-actions">
          <button className="register-back-btn" onClick={() => blocker.proceed()}>Leave anyway</button>
          <Button type="button" onClick={() => blocker.reset()}>Stay on page</Button>
        </div>
      </div>
    )}
    </>
  )
}

export default Register
