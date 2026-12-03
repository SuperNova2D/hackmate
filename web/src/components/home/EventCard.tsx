import type { EventItem } from '../../types'
import { Icon } from './Icon'
import { TypeChip } from './TypeChip'

export function EventCard({ event, teamCount, onFind }: { event: EventItem; teamCount: number; onFind: () => void }) {
  return (
    <article className={`card card--event accent--${event.type}`}>
      <div className="card__top"><TypeChip type={event.type} /><span className="card__count"><Icon name="users" size={14} /> {teamCount} {teamCount === 1 ? 'team' : 'teams'}</span></div>
      <h3>{event.name}</h3>
      <p className="card__blurb">{event.blurb}</p>
      <ul className="meta">
        <li><Icon name="calendar" /> {event.date}</li>
        <li><Icon name="pin" /> {event.place}</li>
        <li><Icon name="clock" /> {event.duration}</li>
      </ul>
      <button type="button" className="btn btn--outline btn--sm" onClick={onFind}>Find teams</button>
    </article>
  )
}
