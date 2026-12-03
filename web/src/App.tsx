import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const HomePage = lazy(() => import('./pages/HomePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

/** Only logged-in users get through; others are sent to /login. */
function Protected({ children }: { children: ReactNode }) {
  const { user, initializing } = useAuth()
  if (initializing) return <div className="splash">Loading…</div>
  return user ? children : <Navigate to="/login" replace />
}

/** Login/signup are for guests; logged-in users go home. */
function GuestOnly({ children }: { children: ReactNode }) {
  const { user, initializing } = useAuth()
  if (initializing) return <div className="splash">Loading…</div>
  return user ? <Navigate to="/home" replace /> : children
}

/** "/" decides where to go: guests see login first, members go to the main page. */
function Entry() {
  const { user, initializing } = useAuth()
  if (initializing) return <div className="splash">Loading…</div>
  return <Navigate to={user ? '/home' : '/login'} replace />
}

export default function App() {
  return (
    <Suspense fallback={<div className="splash">Loading…</div>}>
      <Routes>
        {/* The site opens on the login screen. Logged-in users skip straight to /home. */}
        <Route path="/" element={<Entry />} />
        <Route path="/home" element={<Protected><HomePage /></Protected>} />
        <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
        {/* SignupPage guards itself: it must stay mounted to show the success screen after signing up */}
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<GuestOnly><ForgotPasswordPage /></GuestOnly>} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
