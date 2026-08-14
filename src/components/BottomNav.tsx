import { Home, Users, PlusCircle, MessageCircle, User } from 'lucide-react'
import { motion } from 'framer-motion'

export type Tab = 'home' | 'helpers' | 'post' | 'messages' | 'profile'

const TABS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Tasks', icon: Home },
  { id: 'helpers', label: 'Helpers', icon: Users },
  { id: 'post', label: 'Post', icon: PlusCircle },
  { id: 'messages', label: 'Chats', icon: MessageCircle },
  { id: 'profile', label: 'Profile', icon: User },
]

export default function BottomNav({ tab, setTab, unread }: { tab: Tab; setTab: (t: Tab) => void; unread: number }) {
  return (
    <nav aria-label="Primary" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40">
      <div className="mx-3 mb-3 rounded-2xl bg-ink/95 backdrop-blur-xl shadow-2xl shadow-black/30 border border-white/[0.06] px-2 py-2 flex items-center justify-between">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id
          if (id === 'post') {
            return (
              <button key={id} onClick={() => setTab(id)} aria-label="Post a task" className="relative -top-5 mx-1">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-ember-light to-ember flex items-center justify-center shadow-ember ring-4 ring-cream/90 active:scale-95 hover:brightness-110 transition-all">
                  <Icon className="w-7 h-7 text-white" strokeWidth={2.2} />
                </div>
              </button>
            )
          }
          return (
            <button key={id} onClick={() => setTab(id)} aria-label={label} aria-current={active ? 'page' : undefined}
              className="flex-1 flex flex-col items-center gap-0.5 py-1 relative">
              {active && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="absolute -top-2 h-1 w-8 rounded-full bg-gradient-to-r from-ember-light to-ember"
                />
              )}
              <Icon className={`w-[22px] h-[22px] transition-colors ${active ? 'text-ember-light' : 'text-white/45'}`} strokeWidth={active ? 2.4 : 2} />
              <span className={`text-[10px] font-medium transition-colors ${active ? 'text-ember-light' : 'text-white/45'}`}>{label}</span>
              {id === 'messages' && unread > 0 && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute top-0 right-[22%] min-w-4 h-4 px-1 rounded-full bg-ember text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-ink">
                  {unread > 9 ? '9+' : unread}
                </motion.span>
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
