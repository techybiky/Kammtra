import { X, MapPin, Briefcase, Zap, MessageCircle, ShieldCheck, Award, IndianRupee } from 'lucide-react'
import { motion } from 'framer-motion'
import { trpc } from '@/providers/trpc'
import type { HelperItem } from '@/types'

export default function HelperDetail({ helper, onClose, requireAuth, onOpenChat }: {
  helper: HelperItem
  onClose: () => void
  requireAuth: (fn: () => void) => void
  onOpenChat: () => void
}) {
  const sendMsg = trpc.kaam.chat.send.useMutation()
  const utils = trpc.useUtils()

  const request = () => {
    requireAuth(() => {
      sendMsg.mutate(
        { otherId: helper.userId, taskId: null, body: `Hi ${helper.name.split(' ')[0]}! I found you on Kammtra and I need help with a task. Are you available?` },
        { onSuccess: () => { utils.kaam.chat.conversations.invalidate(); onOpenChat() } },
      )
    })
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center"
      onClick={onClose}>
      <motion.div
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-[430px] bg-cream rounded-t-[28px] sm:rounded-[28px] max-h-[88vh] overflow-y-auto no-scrollbar">
        <div className="bg-gradient-to-br from-ink-800 to-ink-600 px-5 pt-4 pb-8 text-white rounded-t-[28px] relative overflow-hidden">
          <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-ember/25 blur-3xl" aria-hidden />
          <div className="relative flex justify-end">
            <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center active:scale-90 transition-all">
              <X className="w-4 h-4 text-white/80" />
            </button>
          </div>
          <div className="relative flex items-center gap-4 mt-1">
            <div className="relative">
              <div className="w-[72px] h-[72px] rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center text-2xl font-bold">
                {helper.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <span className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-ink-700 ${helper.available ? 'bg-emerald-400' : 'bg-gray-400'}`} />
            </div>
            <div>
              <h2 className="text-lg font-bold">{helper.name}</h2>
              <div className="flex items-center gap-2 text-[12px] text-white/70 mt-1">
                <span className="inline-flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> {helper.jobsDone} jobs done</span>
              </div>
              <div className="flex items-center gap-1 text-[12px] text-white/60 mt-1">
                <MapPin className="w-3.5 h-3.5" /> {helper.city}
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 pb-6 -mt-4">
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { icon: Zap, label: 'Status', value: helper.available ? 'Available' : 'Busy' },
              { icon: Award, label: 'Accepted jobs', value: String(helper.jobsDone) },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-2xl p-3 text-center border border-black/[0.04] shadow-card">
                <s.icon className="w-4 h-4 text-ember mx-auto" />
                <div className="text-[14px] font-bold text-ink mt-1">{s.value}</div>
                <div className="text-[10px] text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-3 bg-white rounded-2xl p-4 border border-black/[0.04] shadow-sm">
            <div className="text-[12px] font-bold text-gray-400 uppercase tracking-wide">About</div>
            <p className="mt-2 text-[14px] text-gray-700 leading-relaxed">{helper.about}</p>
          </div>

          <div className="mt-3 bg-white rounded-2xl p-4 border border-black/[0.04] shadow-sm">
            <div className="text-[12px] font-bold text-gray-400 uppercase tracking-wide">Skills</div>
            <div className="mt-2 flex gap-1.5 flex-wrap">
              {helper.skills.map(s => (
                <span key={s} className="text-[12px] font-semibold px-3 py-1.5 rounded-full bg-ember-50 text-ember border border-ember-100">{s}</span>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 text-[11px] text-gray-400 justify-center">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Agree on the task and price in chat before starting
          </div>
        </div>

        <div className="sticky bottom-0 -mx-0 w-full bg-white/95 backdrop-blur border-t border-gray-100 px-5 py-4">
          <div className="flex gap-3 items-center">
            <div className="shrink-0">
              <div className="text-[11px] text-gray-400">Rate</div>
              <div className="text-xl font-bold text-ember inline-flex items-center">
                <IndianRupee className="w-4 h-4" />{helper.ratePerHour}<span className="text-[12px] font-medium text-gray-400">/hr</span>
              </div>
            </div>
            <button onClick={request} disabled={sendMsg.isPending}
              className="flex-1 h-[52px] rounded-2xl bg-gradient-to-r from-ember-light to-ember text-white font-bold text-sm shadow-ember hover:brightness-110 active:scale-[0.98] disabled:opacity-60 transition-all inline-flex items-center justify-center gap-2">
              <MessageCircle className="w-[18px] h-[18px]" />
              {sendMsg.isPending ? 'Opening chat...' : `Message ${helper.name.split(' ')[0]}`}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
