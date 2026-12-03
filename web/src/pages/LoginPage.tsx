import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/errors'
import { USE_MOCK } from '../api/http'
import { AuthLayout } from '../components/AuthLayout'
import { AuthTabs } from '../components/AuthTabs'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { SocialButtons } from '../components/SocialButtons'
import { TextField } from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { isEmail } from '../lib/validation'

type BannerState = { kind: 'error' | 'warn'; title: string; detail: string; retry?: boolean } | null

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; accountMissing?: boolean }>({})
  const [banner, setBanner] = useState<BannerState>(null)
  const [loading, setLoading] = useState(false)

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    setBanner(null)

    const next: typeof errors = {}
    if (!email.trim()) next.email = 'Enter your email address.'
    else if (!isEmail(email)) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Enter your password.'
    setErrors(next)
    if (next.email || next.password) return

    setLoading(true)
    try {
      await login({ email: email.trim(), password })
      navigate('/home', { replace: true })
    } catch (err) {
      const code = err instanceof ApiError ? err.code : 'UNKNOWN'
      switch (code) {
        case 'ACCOUNT_NOT_FOUND':
          setErrors({ email: 'No account found with this email.', accountMissing: true }); break
        case 'INVALID_PASSWORD':
          setErrors({ password: 'Incorrect password. Try again or reset it.' }); break
        case 'TOO_MANY_ATTEMPTS':
          setBanner({ kind: 'error', title: 'Too many attempts', detail: 'Try again in 5 minutes or reset your password.' }); break
        case 'NETWORK_ERROR':
          setBanner({ kind: 'warn', title: 'Network error', detail: 'Check your connection and try again.', retry: true }); break
        default:
          setBanner({ kind: 'error', title: 'Something went wrong', detail: 'We couldn’t log you in. Try again.', retry: true })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout headline={['Your next team', 'is waiting.']} sub={['Match with builders for hackathons,', 'miniathons and buildathons.']}>
      {banner && (
        <Banner kind={banner.kind} title={banner.title} detail={banner.detail}
          action={banner.retry ? { label: 'Retry', onClick: () => submit() } : undefined} />
      )}
      <AuthTabs />
      <h1>Welcome back</h1>
      <p className="lead">Log in to find your team.</p>

      {USE_MOCK && (
        <div className="demo-box demo-box--login">
          <span><strong>Test account</strong><br />demo@hackmate.dev · demo1234</span>
          <button type="button" className="link-btn" onClick={() => { setEmail('demo@hackmate.dev'); setPassword('demo1234'); setErrors({}); setBanner(null) }}>Fill it in</button>
        </div>
      )}
      <form onSubmit={submit} noValidate>
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com"
          value={email} onChange={(v) => { setEmail(v); setErrors((x) => ({ ...x, email: undefined })) }}
          error={errors.email}
          errorAction={errors.accountMissing && <Link className="link link--sm" to="/signup">Sign up</Link>} />
        <TextField label="Password" type="password" autoComplete="current-password" placeholder="Enter your password"
          value={password} onChange={(v) => { setPassword(v); setErrors((x) => ({ ...x, password: undefined })) }}
          error={errors.password}
          labelAction={<Link className="link link--sm" to="/forgot-password">Forgot password?</Link>} />
        <Button type="submit" loading={loading}>{loading ? 'Signing in…' : 'Log in'}</Button>
      </form>

      <SocialButtons onUnavailable={() => setBanner({ kind: 'warn', title: 'Not available in demo mode', detail: 'Social login needs the real backend.' })} />
      <p className="footer-link">New to HackMate? <Link className="link" to="/signup">Create an account</Link></p>
    </AuthLayout>
  )
}
