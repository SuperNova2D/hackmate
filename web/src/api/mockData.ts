// Fake data store for demo mode. Created teams, join requests and invites are kept in localStorage.
import { EVENTS, PEOPLE, TEAMS } from '../data/seed'
import { ApiError } from './errors'
import type { EventItem, NewTeam, Person, Team, User } from '../types'

const KEY = 'hackmate_mock_data'
interface Store { created: Team[]; requested: string[]; invited: string[] }
const load = (): Store => {
  try { return { created: [], requested: [], invited: [], ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } }
  catch { return { created: [], requested: [], invited: [] } }
}
const save = (s: Store) => localStorage.setItem(KEY, JSON.stringify(s))
const delay = (ms = 450) => new Promise((r) => setTimeout(r, ms))

export const mockData = {
  async events(): Promise<EventItem[]> { await delay(); return EVENTS },

  async teams(): Promise<Team[]> {
    await delay()
    const s = load()
    return [...s.created, ...TEAMS].map((t) => ({ ...t, requested: s.requested.includes(t.id) }))
  },

  async people(): Promise<Person[]> {
    await delay()
    const s = load()
    return PEOPLE.map((p) => ({ ...p, invited: s.invited.includes(p.id) }))
  },

  async createTeam(n: NewTeam, user: User): Promise<Team> {
    await delay(600)
    const s = load()
    if (s.created.some((t) => t.name.toLowerCase() === n.name.toLowerCase()))
      throw new ApiError('VALIDATION_ERROR', 'A team with this name already exists', 409)
    const team: Team = { id: `mine-${Date.now()}`, ...n, members: [user.name], mine: true, requested: false }
    save({ ...s, created: [team, ...s.created] })
    return team
  },

  async setRequest(teamId: string, on: boolean): Promise<void> {
    await delay(250)
    const s = load()
    save({ ...s, requested: on ? [...new Set([...s.requested, teamId])] : s.requested.filter((id) => id !== teamId) })
  },

  async setInvite(personId: string, on: boolean): Promise<void> {
    await delay(250)
    const s = load()
    save({ ...s, invited: on ? [...new Set([...s.invited, personId])] : s.invited.filter((id) => id !== personId) })
  },
}
