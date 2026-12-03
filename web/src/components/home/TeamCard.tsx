import type { EventItem, Team } from '../../types'
import { Avatar } from './Avatar'
import { Icon } from './Icon'
import { TypeChip } from './TypeChip'

interface Props { team: Team; event?: EventItem; busy: boolean; onToggle: () => void }

export function TeamCard({ team, event, busy, onToggle }: Props) {
  const spots = Math.max(team.size - team.members.length, 0)
  const full = spots === 0
  return (
    <article className="card">
      <div className="card__top">
        {event ? <TypeChip type={event.type} /> : <span />}
        {team.mine && <span className="badge">Your team</span>}
      </div>
      <h3>{team.name}</h3>
      {event && <p className="card__event">{event.name}</p>}
      <p className="card__blurb">{team.blurb || 'No description yet.'}</p>
      <div className="card__section">
        <span className="label-sm">Looking for</span>
        <ul className="tags">{team.roles.map((r) => <li key={r} className="tag tag--need">{r}</li>)}</ul>
      </div>
      <div className="card__foot">
        <div className="avatars" aria-label={`${team.members.length} of ${team.size} members`}>
          {team.members.slice(0, 4).map((m) => <Avatar key={m} name={m} size={30} />)}
          <span className="spots">{full ? 'Full' : `${spots} spot${spots > 1 ? 's' : ''} left`}</span>
        </div>
        {team.mine ? (
          <button type="button" className="btn btn--outline btn--sm" disabled>Owner</button>
        ) : (
          <button type="button" className={`btn btn--sm ${team.requested ? 'btn--done' : 'btn--solid'}`} onClick={onToggle} disabled={busy || (full && !team.requested)}>
            {team.requested ? <><Icon name="check" size={14} /> Requested</> : full ? 'Team full' : 'Request to join'}
          </button>
        )}
      </div>
    </article>
  )
}
