import type { EventItem, Person, Team } from '../types'

export const EVENTS: EventItem[] = [
  { id: 'e1', name: 'Build the Future Hackathon', type: 'hackathon', date: 'Dec 18–20, 2026', place: 'Online', duration: '48h', blurb: 'Open theme: tools that make student life easier.' },
  { id: 'e2', name: 'Ship-in-6 Miniathon', type: 'miniathon', date: 'Jan 9, 2027', place: 'Lyon', duration: '6h', blurb: 'One idea, six hours, one working demo.' },
  { id: 'e3', name: 'Campus Buildathon', type: 'buildathon', date: 'Jan 23–24, 2027', place: 'Berlin', duration: '24h', blurb: 'Build and deploy a real product in a day.' },
  { id: 'e4', name: 'AI for Good Hackathon', type: 'hackathon', date: 'Feb 6–8, 2027', place: 'Online', duration: '48h', blurb: 'Use AI to solve a problem that matters.' },
  { id: 'e5', name: 'UI Sprint Miniathon', type: 'miniathon', date: 'Feb 20, 2027', place: 'Online', duration: '8h', blurb: 'Design and code a polished interface fast.' },
  { id: 'e6', name: 'Open Source Buildathon', type: 'buildathon', date: 'Mar 6–7, 2027', place: 'Lisbon', duration: '24h', blurb: 'Ship contributions to real open source projects.' },
]

export const TEAMS: Team[] = [
  { id: 't1', name: 'Pixel Pirates', eventId: 'e1', blurb: 'Building a study-buddy matcher for universities.', roles: ['Backend', 'UI/UX'], members: ['Lina M.', 'Omar K.'], size: 4, mine: false, requested: false },
  { id: 't2', name: 'Null Pointers', eventId: 'e1', blurb: 'Campus carpooling app with live maps.', roles: ['Mobile', 'DevOps'], members: ['Sara B.', 'Yanis T.', 'Nora H.'], size: 5, mine: false, requested: false },
  { id: 't3', name: 'Ship It Sisters', eventId: 'e2', blurb: 'A tiny habit tracker with a social twist.', roles: ['Frontend'], members: ['Amel D.', 'Rym S.'], size: 3, mine: false, requested: false },
  { id: 't4', name: 'Commit Crew', eventId: 'e3', blurb: 'Invoice tool for freelancers, deployed by Sunday.', roles: ['Backend', 'Frontend', 'Designer'], members: ['Karim L.'], size: 4, mine: false, requested: false },
  { id: 't5', name: 'Green Bytes', eventId: 'e4', blurb: 'Energy usage dashboard powered by a small ML model.', roles: ['Data/ML', 'Frontend'], members: ['Ines R.', 'Walid F.'], size: 4, mine: false, requested: false },
  { id: 't6', name: 'Div Soup', eventId: 'e5', blurb: 'Design-system speedrun. We love animations.', roles: ['UI/UX'], members: ['Maya C.', 'Adam P.'], size: 3, mine: false, requested: false },
  { id: 't7', name: 'Merge Conflicts', eventId: 'e6', blurb: 'Help maintainers triage issues with a bot.', roles: ['Backend', 'DevOps'], members: ['Jules V.', 'Samir Z.'], size: 4, mine: false, requested: false },
  { id: 't8', name: 'Rubber Ducks', eventId: 'e4', blurb: 'Mental-health check-in app. Privacy first.', roles: ['Mobile', 'Backend'], members: ['Lea N.'], size: 4, mine: false, requested: false },
]

export const PEOPLE: Person[] = [
  { id: 'p1', name: 'Nadia Benali', role: 'Frontend developer', skills: ['React', 'TypeScript', 'Figma'], interests: ['hackathon', 'miniathon'], bio: 'Loves pixel-perfect UIs and fast prototypes.', invited: false },
  { id: 'p2', name: 'Youssef Haddad', role: 'Backend developer', skills: ['Node.js', 'PostgreSQL', 'Docker'], interests: ['hackathon', 'buildathon'], bio: 'APIs, auth and anything that scales.', invited: false },
  { id: 'p3', name: 'Chloé Martin', role: 'UI/UX designer', skills: ['Figma', 'Prototyping', 'Branding'], interests: ['miniathon', 'hackathon'], bio: 'Turns rough ideas into clean screens.', invited: false },
  { id: 'p4', name: 'Rayan Oussad', role: 'Mobile developer', skills: ['Flutter', 'Firebase', 'Kotlin'], interests: ['buildathon'], bio: 'Ships mobile MVPs over a weekend.', invited: false },
  { id: 'p5', name: 'Elena Rossi', role: 'Data / ML', skills: ['Python', 'PyTorch', 'Pandas'], interests: ['hackathon'], bio: 'Looking for an AI-for-good team.', invited: false },
  { id: 'p6', name: 'Tarek Zidane', role: 'DevOps', skills: ['CI/CD', 'AWS', 'Linux'], interests: ['buildathon', 'hackathon'], bio: 'Makes sure the demo never goes down.', invited: false },
  { id: 'p7', name: 'Mina Kovac', role: 'Full-stack developer', skills: ['Next.js', 'Prisma', 'Tailwind'], interests: ['miniathon', 'buildathon'], bio: 'Fast, scrappy and full-stack.', invited: false },
  { id: 'p8', name: 'Ilyes Mansour', role: 'Product & pitch', skills: ['Pitching', 'Research', 'Slides'], interests: ['hackathon', 'miniathon', 'buildathon'], bio: 'Helps teams tell a story juries remember.', invited: false },
]

export const ROLES = ['Frontend', 'Backend', 'Mobile', 'UI/UX', 'Designer', 'Data/ML', 'DevOps', 'Pitch'] as const
