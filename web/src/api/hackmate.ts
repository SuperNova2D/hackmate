import { http, USE_MOCK } from './http'
import { mockData } from './mockData'
import type { EventItem, NewTeam, Person, Team, User } from '../types'

/**
 * Main-page data. Endpoints (see docs/BACKEND_CONTRACT.md):
 *   GET /events   GET /teams   GET /people
 *   POST /teams                  create a team
 *   PUT|DELETE /teams/:id/request   ask to join / cancel
 *   PUT|DELETE /people/:id/invite   invite / cancel
 */
export const hackmateApi = {
  events: (): Promise<EventItem[]> => (USE_MOCK ? mockData.events() : http<EventItem[]>('/events')),
  teams: (): Promise<Team[]> => (USE_MOCK ? mockData.teams() : http<Team[]>('/teams')),
  people: (): Promise<Person[]> => (USE_MOCK ? mockData.people() : http<Person[]>('/people')),

  createTeam: (n: NewTeam, user: User): Promise<Team> =>
    USE_MOCK ? mockData.createTeam(n, user) : http<Team>('/teams', { method: 'POST', body: n }),

  setRequest: (teamId: string, on: boolean): Promise<void> =>
    USE_MOCK ? mockData.setRequest(teamId, on) : http<void>(`/teams/${teamId}/request`, { method: on ? 'PUT' : 'DELETE' }),

  setInvite: (personId: string, on: boolean): Promise<void> =>
    USE_MOCK ? mockData.setInvite(personId, on) : http<void>(`/people/${personId}/invite`, { method: on ? 'PUT' : 'DELETE' }),
}
