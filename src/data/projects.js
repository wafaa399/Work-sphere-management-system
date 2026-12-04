// Nova Labs sample team + projects
export const TEAM = [
  { id: 'maya', name: 'Maya Chen', title: 'Engineering Lead', color: '#7456e0' },
  { id: 'omar', name: 'Omar Haddad', title: 'Backend Engineer', color: '#159c67' },
  { id: 'sara', name: 'Sara Lindqvist', title: 'Product Designer', color: '#e0568c' },
  { id: 'daniel', name: 'Daniel Park', title: 'Frontend Engineer', color: '#3b82f6' },
  { id: 'priya', name: 'Priya Nair', title: 'Data Analyst', color: '#d98a0b' },
  { id: 'leo', name: 'Leo Martins', title: 'QA Engineer', color: '#0ea5a4' },
  { id: 'hana', name: 'Hana Sato', title: 'Marketing Lead', color: '#a855f7' },
]

export const LEADERS = ['maya', 'sara', 'priya', 'hana']

export const STATUSES = ['Active', 'Completed', 'On hold']

export const INITIAL_PROJECTS = [
  {
    id: 'p1',
    name: 'Nova Mobile App 2.0',
    description: 'Redesign and rebuild the customer mobile app with offline mode and a faster onboarding flow.',
    status: 'Active',
    progress: 68,
    leader: 'maya',
    members: ['maya', 'daniel', 'sara', 'leo'],
    deadline: '2027-01-30',
  },
  {
    id: 'p2',
    name: 'Customer Analytics Dashboard',
    description: 'Real-time dashboard that tracks usage, retention and revenue across all Nova Labs products.',
    status: 'Active',
    progress: 42,
    leader: 'priya',
    members: ['priya', 'omar', 'daniel'],
    deadline: '2027-02-14',
  },
  {
    id: 'p3',
    name: 'Brand Refresh & Website',
    description: 'New visual identity, updated design system and a faster marketing website.',
    status: 'Completed',
    progress: 100,
    leader: 'sara',
    members: ['sara', 'hana', 'daniel'],
    deadline: '2026-11-10',
  },
  {
    id: 'p4',
    name: 'API Gateway Migration',
    description: 'Move legacy REST services behind a unified gateway with rate limiting and observability.',
    status: 'Completed',
    progress: 100,
    leader: 'maya',
    members: ['maya', 'omar', 'leo'],
    deadline: '2026-10-05',
  },
  {
    id: 'p5',
    name: 'AI Support Assistant',
    description: 'Prototype an AI helper that drafts replies for the support team. Paused pending budget approval.',
    status: 'On hold',
    progress: 25,
    leader: 'maya',
    members: ['maya', 'omar', 'priya'],
    deadline: '2027-03-20',
  },
  {
    id: 'p6',
    name: 'Q1 Launch Campaign',
    description: 'Go-to-market campaign for the 2.0 release: landing pages, emails and partner webinars.',
    status: 'On hold',
    progress: 10,
    leader: 'hana',
    members: ['hana', 'sara'],
    deadline: '2027-02-28',
  },
  {
    id: 'p7',
    name: 'Security Audit & Compliance',
    description: 'Annual penetration testing, SOC 2 evidence collection and remediation of findings.',
    status: 'Active',
    progress: 85,
    leader: 'maya',
    members: ['maya', 'leo', 'omar'],
    deadline: '2026-12-18',
  },
]
