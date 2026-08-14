export interface TaskItem {
  id: number
  userId: number
  title: string
  category: string
  description: string
  budget: number
  location: string
  urgency: 'now' | 'today' | 'flexible'
  status: 'open' | 'assigned' | 'done'
  createdAt: Date
  posterName: string | null
  offersCount: number
  mine?: boolean
}

export interface HelperItem {
  id: number
  userId: number
  name: string
  skills: string[]
  ratePerHour: number
  about: string
  city: string
  available: boolean
  jobsDone: number
}

export interface Conversation {
  key: string
  otherId: number
  otherName: string
  taskId: number | null
  taskTitle: string | null
  lastMessage: string
  lastAt: Date
  unread: number
}

export interface OfferItem {
  id: number
  taskId: number
  message: string | null
  status: 'pending' | 'accepted' | 'declined'
  createdAt: Date
  helperName: string | null
  taskTitle: string
}

export function timeAgo(date: Date) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const h = Math.floor(mins / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export function initials(name: string) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}
