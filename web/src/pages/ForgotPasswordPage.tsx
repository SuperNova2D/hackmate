import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { authApi } from '../api/auth'
import { ApiError } from '../api/errors'
import { AuthLayout } from '../components/AuthLayout'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { TextField } from '../components/TextField'
import { isEmail } from '../lib/validation'

type BannerState = { kind: 'error' | 'warn'; title: string; detail: string; retry?: boolean } | null

const BackToLogin = () => (
  <Link className="back-link" to="/login">← Back to log in</Link>
)

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [banner, setBanner] = useState<BannerState>(null)
  const [loading, setLoading] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [demoLink, setDemoLink] = useState<string>()

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    setBanner(null)
    if (!email.trim()) return setError('Enter your email address.')
    if (!isEmail(email)) return setError('Enter a valid email address.')
    setError(undefined)

    setLoading(true)
    try {
      const res = await authApi.forgotPassword(email.trim())
      setDemoLink(res.demoLink)
      setSentTo(email.trim())
    } catch (err) {
      const code = err instanceof ApiError ? err.code : 'UNKNOWN'
      if (code === 'TOO_MANY_ATTEMPTS') setBanner({ kind: 'error', title: 'Too many requests', detail: 'Wait a few minutes before asking for another link.' })
      else if (code === 'NETWORK_ERROR') setBanner({ kind: 'warn', title: 'Network error', detail: 'Check your connection and try again.', retry: true })
      else setBanner({ kind: 'error', title: 'Something went wrong', detail: 'We couldn’t send the link. Try again.', retry: true })
    } finally {
      setLoading(false)
    }
  }

  const hero = { headline: ['Locked out?', 'We’ll get you back in.'] as [string, string], sub: ['Enter your email and we’ll send a link', 'to choose a new password.'] as [string, string] }

  if (sentTo) {
    return (
      <AuthLayout {...hero}>
        <BackToLogin />
        <span className="status-icon status-icon--mail" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3.5 7l8.5 6 8.5-6" /></svg>
        </span>
        <h1>Check your email</h1>
        <p className="lead">If an account exists for <strong>{sentTo}</strong>, a reset link is on its way. It expires in 30 minutes.</p>
        {demoLink && (
          <div className="demo-box">
            <strong>Demo mode:</strong> no email is sent. Open the link instead:<br />
            <a href={demoLink}>{demoLink}</a>
          </div>
        )}
        <div className="stack-gap">
          <Button type="button" variant="outline" loading={loading} onClick={() => submit()}>Resend link</Button>
        </div>
        <p className="footer-link">Wrong email? <button type="button" className="link-btn" onClick={() => setSentTo(null)}>Change it</button></p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout {...hero}>
      {banner && (
        <Banner kind={banner.kind} title={banner.title} detail={banner.detail}
          action={banner.retry ? { label: 'Retry', onClick: () => submit() } : undefined} />
      )}
      <BackToLogin />
      <h1>Forgot password?</h1>
      <p className="lead">No problem. We’ll email you a link to reset it.</p>
      <form onSubmit={submit} noValidate>
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com"
          value={email} onChange={(v) => { setEmail(v); setError(undefined) }} error={error} />
        <Button type="submit" loading={loading}>{loading ? 'Sending…' : 'Send reset link'}</Button>
      </form>
      <p className="footer-link">Remembered it? <Link className="link" to="/login">Log in</Link></p>
    </AuthLayout>
  )
}
