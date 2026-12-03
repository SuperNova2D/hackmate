import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/errors'
import { AuthLayout } from '../components/AuthLayout'
import { AuthTabs } from '../components/AuthTabs'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { Checkbox } from '../components/Checkbox'
import { SocialButtons } from '../components/SocialButtons'
import { StrengthRow } from '../components/StrengthMeter'
import { TextField } from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { isEmail, passwordStrength } from '../lib/validation'

type Errors = { name?: string; email?: string; password?: string; confirm?: string; terms?: string; emailTaken?: boolean }
type BannerState = { kind: 'error' | 'warn'; title: string; detail: string; retry?: boolean } | null

export default function SignupPage() {
  const { user, signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [banner, setBanner] = useState<BannerState>(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const strength = passwordStrength(password)
  const clear = (k: keyof Errors) => setErrors((x) => ({ ...x, [k]: undefined }))

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    setBanner(null)

    const next: Errors = {}
    if (!name.trim()) next.name = 'Enter your full name.'
    if (!email.trim() || !isEmail(email)) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Create a password to continue.'
    else if (!strength.valid) next.password = 'Use 8+ characters with a number.'
    if (!confirm) next.confirm = 'Repeat your password.'
    else if (confirm !== password) next.confirm = 'Passwords don’t match.'
    if (!terms) next.terms = 'Accept the terms to continue.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      await signup({ name: name.trim(), email: email.trim(), password })
      setDone(true)
    } catch (err) {
      const code = err instanceof ApiError ? err.code : 'UNKNOWN'
      switch (code) {
        case 'EMAIL_TAKEN':
          setErrors({ email: 'This email is already registered.', emailTaken: true }); break
        case 'WEAK_PASSWORD':
          setErrors({ password: 'Use 8+ characters with a number.' }); break
        case 'VALIDATION_ERROR':
          setBanner({ kind: 'error', title: 'Check your details', detail: 'Some information looks invalid.' }); break
        case 'NETWORK_ERROR':
          setBanner({ kind: 'warn', title: 'Network error', detail: 'We couldn’t create your account. Try again.', retry: true }); break
        default:
          setBanner({ kind: 'error', title: 'Something went wrong', detail: 'We couldn’t create your account. Try again.', retry: true })
      }
    } finally {
      setLoading(false)
    }
  }

  const hero = { headline: ['Find your team.', 'Build it together.'] as [string, string], sub: ['Post your skills, pick an event and get', 'matched with people who ship.'] as [string, string] }

  // already logged in (and not just finished signing up) -> nothing to do here
  if (user && !done) return <Navigate to="/home" replace />

  if (done) {
    return (
      <AuthLayout {...hero}>
        <div className="success">
          <span className="success__icon" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <h1>You’re in!</h1>
          <p className="lead">Next, set up your profile so teams can find you.</p>
          <Button type="button" onClick={() => navigate('/home', { replace: true })}>Set up my profile</Button>
          <p className="footer-link"><Link className="link" to="/home">Skip for later</Link></p>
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
      <AuthTabs />
      <h1>Create your account</h1>
      <p className="lead">It takes a minute. No team needed yet.</p>

      <form onSubmit={submit} noValidate>
        <TextField label="Full name" autoComplete="name" placeholder="Your name"
          value={name} onChange={(v) => { setName(v); clear('name') }} error={errors.name} />
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com"
          value={email} onChange={(v) => { setEmail(v); clear('email') }} error={errors.email}
          errorAction={errors.emailTaken && <Link className="link link--sm" to="/login">Log in</Link>} />
        <TextField label="Password" type="password" autoComplete="new-password" placeholder="Create a password"
          value={password} onChange={(v) => { setPassword(v); clear('password') }} error={errors.password}
          hint="Use 8+ characters with a number."
          below={<StrengthRow strength={strength} />} />
        <TextField label="Confirm password" type="password" autoComplete="new-password" placeholder="Repeat your password"
          value={confirm} onChange={(v) => { setConfirm(v); clear('confirm') }} error={errors.confirm} />
        <Checkbox checked={terms} onChange={(v) => { setTerms(v); clear('terms') }} error={errors.terms}>
          I agree to the <a className="link" href="/terms">Terms</a> and <a className="link" href="/privacy">Privacy Policy</a>
        </Checkbox>
        <Button type="submit" loading={loading}>{loading ? 'Creating account…' : 'Create account'}</Button>
      </form>

      <SocialButtons onUnavailable={() => setBanner({ kind: 'warn', title: 'Not available in demo mode', detail: 'Social sign up needs the real backend.' })} />
      <p className="footer-link">Already have an account? <Link className="link" to="/login">Log in</Link></p>
    </AuthLayout>
  )
}
