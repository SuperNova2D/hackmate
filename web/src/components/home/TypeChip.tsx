import type { EventType } from '../../types'

const LABEL: Record<EventType, string> = { hackathon: 'Hackathon', miniathon: 'Miniathon', buildathon: 'Buildathon' }

export function TypeChip({ type }: { type: EventType }) {
  return <span className={`type-chip type-chip--${type}`}>{LABEL[type]}</span>
}
