import { useId, useState } from 'react'
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import Button from '../components/Button'
import Card from '../components/Card'
import Seo from '../components/Seo'
import { validateSignin } from '../utils/validation'
import { useContent } from '../hooks/useContent.js'
import { useAuth } from '../hooks/useAuth.js'
import './SignUp.css'

const initialForm = { email: '', password: '' }

const FORM_ERROR_MESSAGES = {
  too_many_attempts: 'Too many attempts. Please wait 15 minutes and try again.',
  google_sign_in_failed: 'Google sign-in failed. Please try again.',
  email_not_verified: 'Please verify your email first. Check your inbox for the link we sent when you signed up.',
  email_exists_use_password: 'An account with this email already exists. Please sign in with your password first.',
}

function SignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const justSignedUp = Boolean(location.state?.justSignedUp)
  const [searchParams] = useSearchParams()
  const sessionExpiredBanner = searchParams.get('session') === 'expired'
  const { t, locale } = useContent()
  const { signIn, signInWithGoogle } = useAuth()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [mergeNotice, setMergeNotice] = useState(false)
  const uid = useId()
  const fid = (name) => `${uid}-${name}`

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const errorText = (key) => {
    if (!key) return null
    const translated = t('auth', 'form_errors', key)
    if (translated && translated !== key) return translated
    return FORM_ERROR_MESSAGES[key] ?? key
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const normalized = { ...form, email: form.email.trim() }
    const nextErrors = validateSignin(normalized)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    const { ok, errors: apiErrors } = await signIn(normalized)
    setSubmitting(false)

    if (!ok) {
      setErrors(apiErrors || { form: 'err_generic' })
      return
    }

    navigate('/')
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    setSubmitting(true)
    const { ok, errors: apiErrors, merged } = await signInWithGoogle(credentialResponse.credential)
    setSubmitting(false)
    if (!ok) {
      setErrors(apiErrors || { form: 'err_generic' })
      return
    }
    if (merged) {
      setMergeNotice(true)
    }
    navigate('/')
  }

  return (
    <>
      <Seo
        path="/sign-in"
        title="Sign In"
        description="Sign in to your Magul Sakwala account to manage your marriage proposal."
        noindex
      />
      <section className="signup-section">
      <div className="signup-intro">
        <h1>{t('auth', 'signin', 'heading')}</h1>
        <p>{t('auth', 'signin', 'subtext')}</p>
      </div>

      <Card className="signup-card">
        {sessionExpiredBanner && (
          <p className="auth-notice">{t('auth', 'notice', 'session_expired')}</p>
        )}
        {justSignedUp && (
          <p className="auth-success">{t('auth', 'notice', 'account_created')}</p>
        )}
        {mergeNotice && (
          <p className="auth-success">{t('auth', 'notice', 'google_merged')}</p>
        )}
        <form onSubmit={handleSubmit} noValidate>
          <label className="field" htmlFor={fid('email')}>
            <span>{t('auth', 'signin', 'label_email')}</span>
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
              required
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? fid('email-err') : undefined}
            />
            {errors.email && <span id={fid('email-err')} className="field-error">{errorText(errors.email)}</span>}
          </label>

          <label className="field" htmlFor={fid('password')}>
            <span>{t('auth', 'signin', 'label_password')}</span>
            <input
              id={fid('password')}
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              autoComplete="current-password"
              maxLength={128}
              required
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? fid('password-err') : undefined}
            />
            {errors.password && <span id={fid('password-err')} className="field-error">{errorText(errors.password)}</span>}
          </label>

          <Link to="/forgot-password" className="auth-forgot">{t('auth', 'signin', 'forgot_password') || 'Forgot password?'}</Link>

          {errors.form && <p className="field-error">{errorText(errors.form)}</p>}

          <Button type="submit" disabled={submitting}>
            {submitting ? (t('auth', 'signin', 'btn_submitting') || 'Signing in…') : (t('auth', 'signin', 'btn_submit') || 'Sign In')}
          </Button>
          <p className="auth-trust">
            {t('auth', 'notice', 'privacy_link') || 'Your data is kept private — Privacy & Trust'}
          </p>
        </form>

        <div className="auth-divider">
          <span>{t('auth', 'signin', 'divider_text')}</span>
        </div>

        <div className="google-button-wrap">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setErrors({ form: 'google_sign_in_failed' })}
            theme="outline"
            shape="pill"
            size="large"
            text="signin_with"
            locale={locale}
            logo_alignment="left"
          />
        </div>

        <p className="auth-switch">
          {t('auth', 'signin', 'switch_prompt')} <Link to="/sign-up">{t('auth', 'signin', 'switch_link')}</Link>
        </p>
      </Card>
    </section>
    </>
  )
}

export default SignIn
