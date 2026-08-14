import { useState, useEffect } from 'react'
import { X, MapPin, Clock, Users, Zap, CalendarClock, ShieldCheck, CheckCircle2, ClipboardCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import { trpc } from '@/providers/trpc'
import { useAuth } from '@/hooks/useAuth'
import type { TaskItem } from '@/types'
import { timeAgo, initials } from '@/types'
import Avatar from './Avatar'

const URGENCY = {
  now: { label: 'Needed right now', icon: Zap, cls: 'text-red-600 bg-red-50' },
  today: { label: 'Needed today', icon: Clock, cls: 'text-amber-600 bg-amber-50' },
  flexible: { label: 'Flexible timing', icon: CalendarClock, cls: 'text-emerald-600 bg-emerald-50' },
}

export default function TaskDetail({ task, onClose, requireAuth, onChanged }: {
  task: TaskItem
  onClose: () => void
  requireAuth: (fn: () => void) => void
  onChanged: () => void
}) {
  const { isAuthenticated } = useAuth()
  const [message, setMessage] = useState('')
  const makeOffer = trpc.kaam.offers.make.useMutation()
  const utils = trpc.useUtils()
  const myOfferQuery = trpc.kaam.offers.myOfferForTask.useQuery(
    { taskId: task.id },
    { enabled: isAuthenticated && !task.mine },
  )

  const offered = !!myOfferQuery.data || makeOffer.isSuccess
  const u = URGENCY[task.urgency]

  const offer = () => {
    requireAuth(() => {
      makeOffer.mutate(
        { taskId: task.id, message: message.trim() || undefined },
        { onSuccess: () => { onChanged(); utils.kaam.offers.myOfferForTask.invalidate(); utils.kaam.chat.conversations.invalidate() } },
      )
    })
  }

  useEffect(() => {
    setMessage('')
    makeOffer.reset()
  }, [task.id])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center"
      onClick={onClose}>
      <motion.div
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        onClick={e => e.stopPropagation()}
        role="dialog" aria-label="Task details"
        className="w-full max-w-[430px] bg-cream rounded-t-[28px] sm:rounded-[28px] max-h-[88vh] overflow-y-auto no-scrollbar">
        <div className="sticky top-0 z-10 bg-cream/95 backdrop-blur px-5 pt-4 pb-2">
          <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-2" aria-hidden />
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold text-gray-400 uppercase tracking-wide">Task details</span>
            <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full bg-white border border-gray-200 hover:bg-gray-50 flex items-center justify-center active:scale-95 transition-all">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="px-5 pb-6 pt-2">
          <h2 className="text-xl font-bold text-ink leading-snug">{task.title}</h2>
          <div className={`mt-3 inline-flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-full ${u.cls}`}>
            <u.icon className="w-3.5 h-3.5" /> {u.label}
          </div>

          <div className="mt-4 bg-white rounded-2xl p-4 border border-black/[0.04]">
            <div className="text-[12px] font-bold text-gray-400 uppercase tracking-wide">Description</div>
            <p className="mt-2 text-[14px] text-gray-700 leading-relaxed">{task.description}</p>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl p-4 border border-black/[0.04] shadow-sm">
              <MapPin className="w-4 h-4 text-ember" />
              <div className="mt-1.5 text-[13px] font-semibold text-ink">{task.location}</div>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-black/[0.04] shadow-sm">
              <Users className="w-4 h-4 text-ember" />
              <div className="mt-1.5 text-[13px] font-semibold text-ink">{task.offersCount} offers so far</div>
              {task.offersCount === 0 && <div className="text-[11px] text-gray-400">Be the first to offer</div>}
            </div>
          </div>

          <div className="mt-3 bg-white rounded-2xl p-4 border border-black/[0.04] shadow-sm flex items-center gap-3">
            <Avatar initials={initials(task.posterName ?? 'U')} size="md" />
            <div>
              <div className="text-[14px] font-semibold text-ink">{task.posterName ?? 'User'}</div>
              <div className="text-[11px] text-gray-400">Posted {timeAgo(task.createdAt)}</div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 text-[11px] text-gray-400 justify-center">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Agree on price in chat; pay the helper directly after the task
          </div>
        </div>

        <div className="sticky bottom-0 -mx-0 w-full bg-white/95 backdrop-blur border-t border-gray-100 px-5 py-4">
          {task.mine ? (
            <div className="h-[52px] rounded-2xl bg-ink/[0.04] border border-gray-200 flex items-center justify-center gap-2 text-gray-600 font-bold text-sm">
              <ClipboardCheck className="w-5 h-5 text-ember" /> This is your task — offers appear in your Profile
            </div>
          ) : offered ? (
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="h-[52px] rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center gap-2 text-emerald-700 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" /> Offer sent — chat is open in Chats tab
            </motion.div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <div className="shrink-0">
                  <div className="text-[11px] text-gray-400">Budget</div>
                  <div className="text-xl font-bold text-ember">₹{task.budget.toLocaleString('en-IN')}</div>
                </div>
                <input value={message} onChange={e => setMessage(e.target.value)}
                  placeholder="Add a short note (optional)..."
                  aria-label="Note to the poster"
                  className="flex-1 bg-cream border border-gray-200 rounded-xl px-3.5 py-3 text-sm outline-none focus:border-ember focus:ring-2 focus:ring-ember/20 transition-all" />
              </div>
              <button onClick={offer} disabled={makeOffer.isPending}
                className="w-full h-[52px] rounded-2xl bg-gradient-to-r from-ember-light to-ember text-white font-bold text-sm shadow-ember hover:brightness-110 active:scale-[0.98] disabled:opacity-60 transition-all">
                {makeOffer.isPending ? 'Sending...' : 'Offer to help'}
              </button>
              {makeOffer.error && <div className="text-[11px] text-red-600 text-center">{makeOffer.error.message}</div>}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
