import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authApi } from '../api/auth'
import { ApiError } from '../api/errors'
import { AuthLayout } from '../components/AuthLayout'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { StrengthRow } from '../components/StrengthMeter'
import { TextField } from '../components/TextField'
import { passwordStrength } from '../lib/validation'

type BannerState = { kind: 'error' | 'warn'; title: string; detail: string; retry?: boolean } | null
type View = 'form' | 'success' | 'invalid'

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({})
  const [banner, setBanner] = useState<BannerState>(null)
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState<View>(token ? 'form' : 'invalid')
  const strength = passwordStrength(password)

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    setBanner(null)
    const next: typeof errors = {}
    if (!password) next.password = 'Create a password to continue.'
    else if (!strength.valid) next.password = 'Use 8+ characters with a number.'
    if (!confirm) next.confirm = 'Repeat your password.'
    else if (confirm !== password) next.confirm = 'Passwords don’t match.'
    setErrors(next)
    if (next.password || next.confirm) return

    setLoading(true)
    try {
      await authApi.resetPassword({ token, password })
      setView('success')
    } catch (err) {
      const code = err instanceof ApiError ? err.code : 'UNKNOWN'
      if (code === 'INVALID_TOKEN') setView('invalid')
      else if (code === 'WEAK_PASSWORD') setErrors({ password: 'Use 8+ characters with a number.' })
      else if (code === 'NETWORK_ERROR') setBanner({ kind: 'warn', title: 'Network error', detail: 'Check your connection and try again.', retry: true })
      else setBanner({ kind: 'error', title: 'Something went wrong', detail: 'We couldn’t update your password. Try again.', retry: true })
    } finally {
      setLoading(false)
    }
  }

  const hero = { headline: ['Fresh start.', 'Same great team.'] as [string, string], sub: ['Choose a new password and jump', 'back into your next hackathon.'] as [string, string] }

  if (view === 'success') {
    return (
      <AuthLayout {...hero}>
        <div className="success">
          <span className="success__icon" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <h1>Password updated</h1>
          <p className="lead">You can now log in with your new password.</p>
          <Button type="button" onClick={() => navigate('/login', { replace: true })}>Log in</Button>
        </div>
      </AuthLayout>
    )
  }

  if (view === 'invalid') {
    return (
      <AuthLayout {...hero}>
        <div className="success">
          <span className="status-icon status-icon--bad" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><path d="M12 6v8M12 18h.01" /></svg>
          </span>
          <h1>Link expired</h1>
          <p className="lead">This reset link is invalid or has already been used.</p>
          <Button type="button" onClick={() => navigate('/forgot-password')}>Request a new link</Button>
          <p className="footer-link"><Link className="link" to="/login">Back to log in</Link></p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout {...hero}>
      {banner && (
        <Banner kind={banner.kind} title={banner.title} detail={banner.detail}
          action={banner.retry ? { label: 'Retry', onClick: () => submit() } : undefined} />
      )}
      <h1>Set a new password</h1>
      <p className="lead">Pick something you haven’t used before.</p>
      <form onSubmit={submit} noValidate>
        <TextField label="New password" type="password" autoComplete="new-password" placeholder="Create a password"
          value={password} onChange={(v) => { setPassword(v); setErrors((x) => ({ ...x, password: undefined })) }}
          error={errors.password} hint="Use 8+ characters with a number." below={<StrengthRow strength={strength} />} />
        <TextField label="Confirm password" type="password" autoComplete="new-password" placeholder="Repeat your password"
          value={confirm} onChange={(v) => { setConfirm(v); setErrors((x) => ({ ...x, confirm: undefined })) }} error={errors.confirm} />
        <Button type="submit" loading={loading}>{loading ? 'Updating…' : 'Update password'}</Button>
      </form>
    </AuthLayout>
  )
}
