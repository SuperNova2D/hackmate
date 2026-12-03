import type { Person } from '../../types'
import { Avatar } from './Avatar'
import { Icon } from './Icon'
import { TypeChip } from './TypeChip'

export function PersonCard({ person, busy, onToggle }: { person: Person; busy: boolean; onToggle: () => void }) {
  return (
    <article className="card">
      <div className="person__head">
        <Avatar name={person.name} size={46} />
        <div><h3>{person.name}</h3><p className="card__event">{person.role}</p></div>
      </div>
      <p className="card__blurb">{person.bio}</p>
      <ul className="tags">{person.skills.map((s) => <li key={s} className="tag">{s}</li>)}</ul>
      <div className="card__foot">
        <div className="chips-row">{person.interests.map((i) => <TypeChip key={i} type={i} />)}</div>
      </div>
      <button type="button" className={`btn btn--sm ${person.invited ? 'btn--done' : 'btn--solid'}`} onClick={onToggle} disabled={busy}>
        {person.invited ? <><Icon name="check" size={14} /> Invited</> : 'Invite to my team'}
      </button>
    </article>
  )
}
