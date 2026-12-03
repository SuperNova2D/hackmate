import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ApiError } from '../../api/errors'
import { ROLES } from '../../data/seed'
import type { EventItem, NewTeam } from '../../types'
import { Button } from '../Button'
import { Icon } from './Icon'

interface Props {
  events: EventItem[]
  defaultEventId?: string
  onClose: () => void
  onCreate: (team: NewTeam) => Promise<void>
}

type Errors = { name?: string; eventId?: string; roles?: string; form?: string }

export function CreateTeamModal({ events, defaultEventId, onClose, onCreate }: Props) {
  const [name, setName] = useState('')
  const [eventId, setEventId] = useState(defaultEventId ?? '')
  const [blurb, setBlurb] = useState('')
  const [roles, setRoles] = useState<string[]>([])
  const [size, setSize] = useState(4)
  const [errors, setErrors] = useState<Errors>({})
  const [loading, setLoading] = useState(false)
  const first = useRef<HTMLInputElement>(null)

  useEffect(() => {
    first.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const toggleRole = (r: string) => {
    setRoles((x) => (x.includes(r) ? x.filter((y) => y !== r) : [...x, r]))
    setErrors((x) => ({ ...x, roles: undefined }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next: Errors = {}
    if (name.trim().length < 3) next.name = 'Give your team a name (3+ characters).'
    if (!eventId) next.eventId = 'Pick an event.'
    if (roles.length === 0) next.roles = 'Choose at least one role you need.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      await onCreate({ name: name.trim(), eventId, blurb: blurb.trim(), roles, size })
    } catch (err) {
      const code = err instanceof ApiError ? err.code : 'UNKNOWN'
      if (code === 'VALIDATION_ERROR') setErrors({ name: 'A team with this name already exists.' })
      else if (code === 'NETWORK_ERROR') setErrors({ form: 'Network error. Check your connection and try again.' })
      else setErrors({ form: 'Something went wrong. Try again.' })
      setLoading(false)
    }
  }

  const Err = ({ msg }: { msg?: string }) => msg ? <div className="field__msg field__msg--tight"><span className="field__error"><span className="dot" aria-hidden="true">!</span>{msg}</span></div> : null

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="ct-title">
        <div className="modal__head">
          <h2 id="ct-title">Create a team</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
        </div>
        <form onSubmit={submit} noValidate>
          {errors.form && <div className="form-error" role="alert">{errors.form}</div>}
          <div className="field">
            <div className="field__top"><label htmlFor="ct-name">Team name</label></div>
            <div className={`input ${errors.name ? 'input--error' : ''}`}>
              <input id="ct-name" ref={first} value={name} maxLength={30} placeholder="e.g. Pixel Pirates" aria-invalid={!!errors.name}
                onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })) }} />
            </div>
            <Err msg={errors.name} />
          </div>
          <div className="field">
            <div className="field__top"><label htmlFor="ct-event">Event</label></div>
            <div className={`input ${errors.eventId ? 'input--error' : ''}`}>
              <select id="ct-event" value={eventId} aria-invalid={!!errors.eventId}
                onChange={(e) => { setEventId(e.target.value); setErrors((x) => ({ ...x, eventId: undefined })) }}>
                <option value="">Choose an event…</option>
                {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name} · {ev.date}</option>)}
              </select>
            </div>
            <Err msg={errors.eventId} />
          </div>
          <div className="field">
            <div className="field__top"><label htmlFor="ct-blurb">What are you building? <span className="optional">(optional)</span></label></div>
            <div className="input input--area">
              <textarea id="ct-blurb" rows={2} maxLength={120} value={blurb} placeholder="One sentence is enough." onChange={(e) => setBlurb(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <div className="field__top"><span className="label">Roles you need</span></div>
            <div className="role-picker" role="group" aria-label="Roles you need">
              {ROLES.map((r) => (
                <button key={r} type="button" className={`tag tag--btn ${roles.includes(r) ? 'tag--on' : ''}`} aria-pressed={roles.includes(r)} onClick={() => toggleRole(r)}>{r}</button>
              ))}
            </div>
            <Err msg={errors.roles} />
          </div>
          <div className="field">
            <div className="field__top"><label htmlFor="ct-size">Team size</label></div>
            <div className="input">
              <select id="ct-size" value={size} onChange={(e) => setSize(Number(e.target.value))}>
                {[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} people</option>)}
              </select>
            </div>
          </div>
          <div className="modal__actions">
            <button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button>
            <Button type="submit" loading={loading} className="btn--sm-fixed">{loading ? 'Creating…' : 'Create team'}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
