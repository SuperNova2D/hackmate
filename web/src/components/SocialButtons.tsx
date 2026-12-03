import { authApi } from '../api/auth'
import { USE_MOCK } from '../api/http'
import { Button } from './Button'

export function SocialButtons({ onUnavailable }: { onUnavailable: () => void }) {
  const go = (p: 'github' | 'google') => {
    if (USE_MOCK) return onUnavailable() // OAuth needs the real backend
    window.location.href = authApi.oauthUrl(p)
  }
  return (
    <>
      <div className="divider"><span>or</span></div>
      <div className="social">
        <Button type="button" variant="outline" onClick={() => go('github')}>GitHub</Button>
        <Button type="button" variant="outline" onClick={() => go('google')}>Google</Button>
      </div>
    </>
  )
}
