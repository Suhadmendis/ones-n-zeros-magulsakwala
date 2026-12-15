import { useCallback, useEffect, useState } from 'react'
import { AuthContext } from './AuthContext.js'

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, data }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionExpired, setSessionExpired] = useState(false)

  // Clear sessionExpired flag once the caller has consumed it
  const clearSessionExpired = useCallback(() => setSessionExpired(false), [])

  useEffect(() => {
    fetch('/api/me.php', { credentials: 'include' })
      .then((res) => {
        if (res.status >= 500) throw Object.assign(new Error('server_error'), { serverError: true })
        return res.json()
      })
      .then((data) => setUser(data.user ?? null))
      .catch((err) => { if (!err.serverError) setUser(null) })
      .finally(() => setLoading(false))
  }, [])

  const signUp = useCallback(async (form) => {
    const { ok, status, data } = await postJson('/api/signup.php', form)
    if (status === 401) { setUser(null); setSessionExpired(true) }
    // Signup no longer auto-logs in — user must verify email first.
    return { ok, errors: data.errors, verify: data.verify ?? false }
  }, [])

  const signIn = useCallback(async (form) => {
    const { ok, status, data } = await postJson('/api/login.php', form)
    if (status === 401 && user) { setUser(null); setSessionExpired(true) }
    if (ok) setUser(data.user)
    return { ok, errors: data.errors }
  }, [user])

  const signInWithGoogle = useCallback(async (credential) => {
    const { ok, status, data } = await postJson('/api/google_auth.php', { credential })
    if (status === 401 && user) { setUser(null); setSessionExpired(true) }
    if (ok) setUser(data.user)
    return { ok, errors: data.errors, merged: data.merged ?? false }
  }, [user])

  const signOut = useCallback(async () => {
    const res = await fetch('/api/logout.php', { method: 'POST', credentials: 'include' })
    if (!res.ok) {
      console.error('logout request failed — session may persist on server')
    }
    setUser(null)
  }, [])

  // Global 401 handler: any page-level fetch that returns 401 triggers
  // a redirect to /sign-in with a session-expired message.
  useEffect(() => {
    if (!sessionExpired) return
    // Use window.location so we work outside the React Router context.
    window.location.assign('/sign-in?session=expired')
  }, [sessionExpired])

  const value = { user, loading, sessionExpired, clearSessionExpired, signUp, signIn, signInWithGoogle, signOut }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
