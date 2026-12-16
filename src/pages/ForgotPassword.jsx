import { useId, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Button from '../components/Button'
import Card from '../components/Card'
import Seo from '../components/Seo'
import { useContent } from '../hooks/useContent.js'
import './SignUp.css'
import './ForgotPassword.css'

const TOO_MANY = 'Too many attempts. Please wait 15 minutes and try again.'

function ForgotPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const uid = useId()
  const fid = (name) => `${uid}-${name}`
  const { t } = useContent()

  return (
    <>
      <Seo path="/forgot-password" title="Reset Password" noindex />
      <section className="signup-section">
        <div className="signup-intro">
          <h1>{token ? t('auth', 'forgot', 'title_reset') : t('auth', 'forgot', 'title_request')}</h1>
          <p>{token ? t('auth', 'forgot', 'subtitle_reset') : t('auth', 'forgot', 'subtitle_request')}</p>
        </div>

        <Card className="signup-card">
          {token ? (
            <ResetForm token={token} fid={fid} />
          ) : (
            <RequestForm fid={fid} />
          )}

          <p className="auth-switch">
            <Link to="/sign-in">{t('auth', 'forgot', 'btn_back')}</Link>
          </p>
        </Card>
      </section>
    </>
  )
}

function RequestForm({ fid }) {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [limited, setLimited] = useState(false)
  const { t } = useContent()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setLimited(false)
    try {
      const res = await fetch('/api/password-reset.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      if (res.status === 429) {
        setLimited(true)
        setSubmitting(false)
        return
      }
    } catch {
      // intentionally swallowed — always show success to avoid email enumeration
    }
    setSubmitting(false)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <p className="auth-success">
        {t('auth', 'forgot', 'success_sent')}
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {limited && <p className="fp-error">{TOO_MANY}</p>}
      <label className="field" htmlFor={fid('email')}>
        <span>{t('auth', 'forgot', 'label_email')}</span>
        <input
          id={fid('email')}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          required
        />
      </label>

      <Button type="submit" disabled={submitting || !email.trim()}>
        {submitting ? t('auth', 'forgot', 'btn_sending') : t('auth', 'forgot', 'btn_send')}
      </Button>
    </form>
  )
}

function ResetForm({ token, fid }) {
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(null) // 'success' | 'error' | null
  const { t } = useContent()

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setStatus('mismatch')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/password-reset.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password: form.password }),
      })
      setStatus(res.ok ? 'success' : res.status === 429 ? 'limited' : 'error')
    } catch {
      setStatus('error')
    } finally {
      setSubmitting(false)
    }
  }

  if (status === 'success') {
    return (
      <div>
        <p className="auth-success">
          {t('auth', 'forgot', 'success_reset')}
        </p>
        <p style={{ marginTop: 16, textAlign: 'center', fontSize: 14 }}>
          <Link to="/sign-in">{t('auth', 'forgot', 'btn_go_signin')}</Link>
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {status === 'error' && (
        <p className="fp-error">{t('auth', 'forgot', 'err_invalid_link')}</p>
      )}
      {status === 'limited' && <p className="fp-error">{TOO_MANY}</p>}
      {status === 'mismatch' && (
        <p className="fp-error">{t('auth', 'forgot', 'err_passwords_no_match')}</p>
      )}

      <label className="field" htmlFor={fid('password')}>
        <span>{t('auth', 'forgot', 'label_new_password')}</span>
        <input
          id={fid('password')}
          type="password"
          value={form.password}
          onChange={handleChange('password')}
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
        />
      </label>

      <label className="field" htmlFor={fid('confirm')}>
        <span>{t('auth', 'forgot', 'label_confirm_password')}</span>
        <input
          id={fid('confirm')}
          type="password"
          value={form.confirm}
          onChange={handleChange('confirm')}
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
        />
      </label>

      <Button type="submit" disabled={submitting || !form.password || !form.confirm}>
        {submitting ? t('auth', 'forgot', 'btn_resetting') : t('auth', 'forgot', 'btn_reset')}
      </Button>
    </form>
  )
}

export default ForgotPassword
