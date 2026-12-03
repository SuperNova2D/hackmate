export interface User {
  id: string
  name: string
  email: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface LoginPayload {
  email: string
  password: string
}

export interface SignupPayload {
  name: string
  email: string
  password: string
}

/** Machine-readable error codes. The backend should send these in `{ code, message }`. */
export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'INVALID_PASSWORD'
  | 'ACCOUNT_NOT_FOUND'
  | 'TOO_MANY_ATTEMPTS'
  | 'EMAIL_TAKEN'
  | 'WEAK_PASSWORD'
  | 'VALIDATION_ERROR'
  | 'INVALID_TOKEN'
  | 'UNAUTHORIZED'
  | 'UNKNOWN'

export interface ResetPayload {
  token: string
  password: string
}

/** Only the mock backend fills `demoLink` (so judges can click through without an email server). */
export interface ForgotResponse {
  demoLink?: string
}

/* ---------- main page data ---------- */
export type EventType = 'hackathon' | 'miniathon' | 'buildathon'

export interface EventItem {
  id: string
  name: string
  type: EventType
  date: string
  place: string
  duration: string
  blurb: string
}

export interface Team {
  id: string
  name: string
  eventId: string
  blurb: string
  /** roles the team still needs */
  roles: string[]
  members: string[]
  /** max team size */
  size: number
  /** created by the current user */
  mine: boolean
  /** current user asked to join */
  requested: boolean
}

export interface Person {
  id: string
  name: string
  role: string
  skills: string[]
  interests: EventType[]
  bio: string
  /** current user invited this person */
  invited: boolean
}

export interface NewTeam {
  name: string
  eventId: string
  blurb: string
  roles: string[]
  size: number
}
