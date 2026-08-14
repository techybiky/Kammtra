import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Check, ClipboardList, ClipboardCheck, ShieldCheck } from 'lucide-react'
import AuthShell from '@/components/AuthShell'
import MobileAuth from '@/components/MobileAuth'

type Intent = 'post' | 'earn' | null

const INTENTS: { id: Exclude<Intent, null>; icon: typeof ClipboardList; title: string; text: string }[] = [
  { id: 'post', icon: ClipboardList, title: 'I need help', text: 'Post tasks and get offers from trusted local helpers' },
  { id: 'earn', icon: ClipboardCheck, title: 'I want to earn', text: 'List your skills and make money on your own schedule' },
]

const INCLUDED = [
  'Unlimited task posts, forever free',
  'Helper mode included — switch anytime',
  'Direct chat with zero middlemen',
]

export default function Signup() {
  const [intent, setIntent] = useState<Intent>(null)

  return (
    <AuthShell
      title="Create your"
      highlight="free account."
      subtitle="Takes about 30 seconds — just your mobile number. One account works for posting tasks and earning money."
      footer={
        <p className="text-center text-[13px] text-white/60">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-white hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      {/* intent picker */}
      <div className="grid grid-cols-2 gap-3">
        {INTENTS.map((it, i) => {
          const active = intent === it.id
          return (
            <motion.button
              key={it.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08, duration: 0.4 }}
              onClick={() => setIntent(it.id)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              aria-pressed={active}
              className={`relative rounded-2xl border-2 p-4 text-left transition-colors duration-200 ${
                active ? 'border-ember bg-ember/15 shadow-md shadow-ember/20' : 'border-white/15 bg-white/[0.06]'
              }`}
            >
              {active && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gradient-to-br from-ember-light to-ember flex items-center justify-center shadow-md shadow-ember/40"
                >
                  <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                </motion.span>
              )}
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${active ? 'bg-gradient-to-br from-ember-light to-ember shadow-md shadow-ember/30' : 'bg-white/10'}`}>
                <it.icon className="w-5 h-5 text-white" />
              </div>
              <div className="mt-2.5 text-[14px] font-bold text-white">{it.title}</div>
              <div className="mt-1 text-[11px] text-white/60 leading-snug">{it.text}</div>
            </motion.button>
          )
        })}
      </div>
      <p className="mt-2 text-center text-[11px] text-white/40">
        Just a starting point — you can do both with the same account.
      </p>

      <div className="mt-6 flex items-center gap-3">
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-[11px] font-semibold text-white/40">VERIFY YOUR NUMBER</span>
        <div className="flex-1 h-px bg-white/10" />
      </div>

      <div className="mt-4">
        <MobileAuth />
      </div>

      <ul className="mt-6 flex flex-col gap-2">
        {INCLUDED.map((item, i) => (
          <motion.li
            key={item}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.07, duration: 0.35 }}
            className="flex items-center gap-2.5 text-[13px] text-white/80"
          >
            <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Check className="w-3 h-3 text-white" strokeWidth={3} />
            </span>
            {item}
          </motion.li>
        ))}
      </ul>

      <p className="mt-5 text-center text-[12px] text-white/50">
        Just looking around?{' '}
        <Link to="/app" className="font-semibold text-white/80 hover:text-white hover:underline">
          Continue as guest
        </Link>
      </p>
      <p className="mt-4 text-center text-[10px] text-white/30 leading-relaxed">
        <ShieldCheck className="w-3 h-3 inline-block mr-1 -mt-0.5 text-emerald-300" />
        By continuing you agree to play fair: honest task descriptions, respectful chats, and paying helpers what you promised.
      </p>
    </AuthShell>
  )
}
