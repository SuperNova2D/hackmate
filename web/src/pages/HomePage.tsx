import { useCallback, useEffect, useMemo, useState } from 'react'
import { hackmateApi } from '../api/hackmate'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { Logo } from '../components/Logo'
import { ThemeToggle } from '../components/ThemeToggle'
import { CreateTeamModal } from '../components/home/CreateTeamModal'
import { EventCard } from '../components/home/EventCard'
import { Icon } from '../components/home/Icon'
import { PersonCard } from '../components/home/PersonCard'
import { TeamCard } from '../components/home/TeamCard'
import { useAuth } from '../context/AuthContext'
import type { EventItem, EventType, NewTeam, Person, Team } from '../types'

type Tab = 'events' | 'teams' | 'people'
type Filter = 'all' | EventType
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' }, { id: 'hackathon', label: 'Hackathons' }, { id: 'miniathon', label: 'Miniathons' }, { id: 'buildathon', label: 'Buildathons' },
]

export default function HomePage() {
  const { user, logout } = useAuth()
  const [tab, setTab] = useState<Tab>('events')
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [eventId, setEventId] = useState<string | null>(null)

  const [events, setEvents] = useState<EventItem[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [people, setPeople] = useState<Person[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [modal, setModal] = useState(false)
  const [toast, setToast] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setFailed(false)
    try {
      const [e, t, p] = await Promise.all([hackmateApi.events(), hackmateApi.teams(), hackmateApi.people()])
      setEvents(e); setTeams(t); setPeople(p)
    } catch { setFailed(true) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(id)
  }, [toast])

  const eventById = useMemo(() => new Map(events.map((e) => [e.id, e])), [events])
  const q = query.trim().toLowerCase()
  const has = (...parts: string[]) => !q || parts.join(' ').toLowerCase().includes(q)

  const shownEvents = events.filter((e) => (filter === 'all' || e.type === filter) && has(e.name, e.blurb, e.place))
  const shownTeams = teams.filter((t) => {
    const ev = eventById.get(t.eventId)
    return (!eventId || t.eventId === eventId) && (filter === 'all' || ev?.type === filter) && has(t.name, t.blurb, t.roles.join(' '), ev?.name ?? '')
  })
  const shownPeople = people.filter((p) => (filter === 'all' || p.interests.includes(filter)) && has(p.name, p.role, p.skills.join(' '), p.bio))

  async function toggleRequest(team: Team) {
    const on = !team.requested
    setBusy(team.id)
    setTeams((x) => x.map((t) => (t.id === team.id ? { ...t, requested: on } : t)))
    try {
      await hackmateApi.setRequest(team.id, on)
      setToast(on ? `Request sent to ${team.name}` : `Request to ${team.name} cancelled`)
    } catch {
      setTeams((x) => x.map((t) => (t.id === team.id ? { ...t, requested: !on } : t)))
      setToast('Couldn’t update your request. Check your connection.')
    } finally { setBusy(null) }
  }

  async function toggleInvite(person: Person) {
    const on = !person.invited
    setBusy(person.id)
    setPeople((x) => x.map((p) => (p.id === person.id ? { ...p, invited: on } : p)))
    try {
      await hackmateApi.setInvite(person.id, on)
      setToast(on ? `Invite sent to ${person.name}` : `Invite to ${person.name} cancelled`)
    } catch {
      setPeople((x) => x.map((p) => (p.id === person.id ? { ...p, invited: !on } : p)))
      setToast('Couldn’t update the invite. Check your connection.')
    } finally { setBusy(null) }
  }

  async function createTeam(n: NewTeam) {
    const team = await hackmateApi.createTeam(n, user!)
    setTeams((x) => [team, ...x])
    setModal(false); setTab('teams'); setEventId(null); setFilter('all'); setQuery('')
    setToast(`${team.name} is live. Teammates can now find you.`)
  }

  const openSpots = teams.reduce((n, t) => n + Math.max(t.size - t.members.length, 0), 0)
  const selectedEvent = eventId ? eventById.get(eventId) : undefined
  const firstName = user?.name?.split(' ')[0] ?? 'there'
  const TABS: { id: Tab; label: string; count: number }[] = [
    { id: 'events', label: 'Events', count: events.length }, { id: 'teams', label: 'Teams', count: teams.length }, { id: 'people', label: 'People', count: people.length },
  ]

  return (
    <div className="app">
      <header className="app-bar">
        <Logo />
        <div className="app-bar__right">
          <ThemeToggle />
          <span className="app-bar__user">{user?.name}</span>
          <Button variant="outline" className="btn--sm-fixed" onClick={logout}>Log out</Button>
        </div>
      </header>

      <main className="app-main">
        <section className="welcome">
          <div>
            <h1>Hi {firstName}, let’s find your team.</h1>
            <p>Join a team that needs your skills, or start your own for the next event.</p>
            <ul className="stats">
              <li><strong>{events.length}</strong> upcoming events</li>
              <li><strong>{openSpots}</strong> open spots</li>
              <li><strong>{people.length}</strong> builders looking</li>
            </ul>
          </div>
          <button type="button" className="btn btn--amber" onClick={() => setModal(true)}><Icon name="plus" size={18} /> Create a team</button>
          <span className="orb orb--1" aria-hidden="true" /><span className="orb orb--2" aria-hidden="true" />
        </section>

        {failed && <Banner kind="warn" title="Couldn’t load data" detail="Check your connection and try again." action={{ label: 'Retry', onClick: load }} />}

        <div className="toolbar">
          <div className="nav-tabs" role="tablist" aria-label="Browse">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'active' : ''} onClick={() => { setTab(t.id); if (t.id !== 'teams') setEventId(null) }}>
                {t.label} <span className="nav-tabs__n">{t.count}</span>
              </button>
            ))}
          </div>
          <label className="search">
            <Icon name="search" size={18} />
            <input type="search" placeholder={tab === 'people' ? 'Search skills or names' : tab === 'teams' ? 'Search teams or roles' : 'Search events'} value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>

        <div className="filters" role="group" aria-label="Filter by event type">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className={`filter ${filter === f.id ? 'filter--on' : ''}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>
          ))}
          {selectedEvent && tab === 'teams' && (
            <button type="button" className="filter filter--event" onClick={() => setEventId(null)}>{selectedEvent.name} <Icon name="close" size={14} /></button>
          )}
        </div>

        {loading ? (
          <div className="grid" aria-busy="true" aria-label="Loading">
            {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="card skeleton" />)}
          </div>
        ) : (
          <>
            {tab === 'events' && (shownEvents.length ? (
              <div className="grid">{shownEvents.map((e) => (
                <EventCard key={e.id} event={e} teamCount={teams.filter((t) => t.eventId === e.id).length} onFind={() => { setTab('teams'); setEventId(e.id); setFilter('all'); setQuery('') }} />
              ))}</div>
            ) : <Empty onReset={() => { setQuery(''); setFilter('all') }} />)}

            {tab === 'teams' && (shownTeams.length ? (
              <div className="grid">{shownTeams.map((t) => (
                <TeamCard key={t.id} team={t} event={eventById.get(t.eventId)} busy={busy === t.id} onToggle={() => toggleRequest(t)} />
              ))}</div>
            ) : <Empty onReset={() => { setQuery(''); setFilter('all'); setEventId(null) }} action={{ label: 'Create a team', onClick: () => setModal(true) }} />)}

            {tab === 'people' && (shownPeople.length ? (
              <div className="grid">{shownPeople.map((p) => (
                <PersonCard key={p.id} person={p} busy={busy === p.id} onToggle={() => toggleInvite(p)} />
              ))}</div>
            ) : <Empty onReset={() => { setQuery(''); setFilter('all') }} />)}
          </>
        )}
      </main>

      {modal && <CreateTeamModal events={events} defaultEventId={eventId ?? undefined} onClose={() => setModal(false)} onCreate={createTeam} />}
      <div className="toast" role="status" aria-live="polite">{toast}</div>
    </div>
  )
}

function Empty({ onReset, action }: { onReset: () => void; action?: { label: string; onClick: () => void } }) {
  return (
    <div className="empty">
      <h3>Nothing matches</h3>
      <p>Try a different search or clear the filters.</p>
      <div className="empty__actions">
        <button type="button" className="btn btn--outline btn--sm" onClick={onReset}>Clear filters</button>
        {action && <button type="button" className="btn btn--solid btn--sm" onClick={action.onClick}>{action.label}</button>}
      </div>
    </div>
  )
}
