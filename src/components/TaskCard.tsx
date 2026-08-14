import { MapPin, Clock, Users, Zap, CalendarClock, Hourglass } from 'lucide-react'
import { motion } from 'framer-motion'
import type { TaskItem } from '@/types'
import { timeAgo, initials } from '@/types'
import Avatar from './Avatar'

const URGENCY = {
  now: { label: 'Right now', cls: 'bg-red-50 text-red-600 border-red-100', icon: Zap },
  today: { label: 'Today', cls: 'bg-amber-50 text-amber-600 border-amber-100', icon: Clock },
  flexible: { label: 'Flexible', cls: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: CalendarClock },
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  assigned: { label: 'Assigned', cls: 'bg-sky-50 text-sky-600 border-sky-100' },
  done: { label: 'Completed', cls: 'bg-gray-100 text-gray-500 border-gray-200' },
}

export default function TaskCard({ task, onClick, index = 0 }: { task: TaskItem; onClick: () => void; index?: number }) {
  const u = URGENCY[task.urgency]
  const UIcon = u.icon
  const sb = task.status !== 'open' ? STATUS_BADGE[task.status] : null
  return (
    <motion.button
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.4), duration: 0.3 }}
      onClick={onClick}
      className="w-full text-left bg-white rounded-2xl p-4 shadow-card border border-black/[0.04] hover:shadow-lift hover:-translate-y-0.5 active:scale-[0.98] transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-[15px] leading-snug text-ink flex-1">{task.title}</h3>
        <div className="text-right shrink-0">
          <div className="text-lg font-bold text-ember">₹{task.budget.toLocaleString('en-IN')}</div>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2 flex-wrap">
        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${u.cls}`}>
          <UIcon className="w-3 h-3" /> {u.label}
        </span>
        {sb && (
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${sb.cls}`}>{sb.label}</span>
        )}
        {task.mine && (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-ink text-white">Your post</span>
        )}
      </div>
      <div className="mt-3 flex items-center gap-3 text-[12px] text-gray-500">
        <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {task.location}</span>
      </div>
      <div className="mt-3 pt-3 border-t border-dashed border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Avatar initials={initials(task.posterName ?? 'U')} size="sm" />
          <div>
            <div className="text-[12px] font-medium text-ink">{task.posterName ?? 'User'}</div>
            <div className="text-[11px] text-gray-400 inline-flex items-center gap-1">
              <Hourglass className="w-3 h-3" />{timeAgo(task.createdAt)}
            </div>
          </div>
        </div>
        <span className="text-[12px] text-gray-500 inline-flex items-center gap-1">
          <Users className="w-3.5 h-3.5" /> {task.offersCount} offers
        </span>
      </div>
    </motion.button>
  )
}
