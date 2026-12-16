import { useEffect, useReducer } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Card from '../components/Card'
import Seo from '../components/Seo'
import './SignUp.css'

const ERROR_MESSAGES = {
  token_invalid: 'This verification link is invalid or incomplete.',
  token_already_used: 'This verification link has already been used. If you have already verified, sign in below.',
  token_expired: 'This verification link has expired. Please create your account again to receive a new one.',
  err_generic: 'Verification failed — something went wrong on our end. Please try signing in, or contact us if the problem continues.',
}

function reducer(state, action) {
  switch (action.type) {
    case 'success': return { status: 'success', errorKey: null }
    case 'error': return { status: 'error', errorKey: action.errorKey }
    default: return state
  }
}

function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''

  // Derive initial state: if there is no token at all, skip the fetch entirely.
  const [state, dispatch] = useReducer(
    reducer,
    token ? { status: 'loading', errorKey: null } : { status: 'error', errorKey: 'token_invalid' },
  )

  useEffect(() => {
    if (!token) return

    let cancelled = false
    fetch('/api/verify-email.php?token=' + encodeURIComponent(token), {
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return
        if (data.ok) {
          dispatch({ type: 'success' })
        } else {
          dispatch({ type: 'error', errorKey: data.error ?? 'err_generic' })
        }
      })
      .catch(() => {
        if (!cancelled) dispatch({ type: 'error', errorKey: 'err_generic' })
      })
    return () => { cancelled = true }
  }, [token])

  return (
    <>
      <Seo path="/verify-email" title="Verify Email" noindex />
      <section className="signup-section">
        <div className="signup-intro">
          <h1>Email verification</h1>
        </div>

        <Card className="signup-card">
          {state.status === 'loading' && (
            <p style={{ textAlign: 'center', padding: '12px 0' }}>Verifying your email…</p>
          )}

          {state.status === 'success' && (
            <>
              <p className="auth-success">
                Your email is verified. Sign in to continue.
              </p>
              <p className="auth-switch">
                <Link to="/sign-in">Go to Sign In</Link>
              </p>
            </>
          )}

          {state.status === 'error' && (
            <>
              <p className="field-error" style={{ marginBottom: 16 }}>
                {ERROR_MESSAGES[state.errorKey] ?? ERROR_MESSAGES.err_generic}
              </p>
              <p className="auth-switch">
                <Link to="/sign-in">Back to Sign In</Link>
              </p>
            </>
          )}
        </Card>
      </section>
    </>
  )
}

export default VerifyEmail
