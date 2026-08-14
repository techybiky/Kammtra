import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Zap, ShieldCheck, Clock } from 'lucide-react'
import AuthShell from '@/components/AuthShell'
import MobileAuth from '@/components/MobileAuth'

const PERKS = [
  { icon: Zap, text: 'Offers from nearby helpers in minutes' },
  { icon: ShieldCheck, text: 'Pay only when the job is done' },
  { icon: Clock, text: 'Pick up where you left off, on any device' },
]

export default function Login() {
  return (
    <AuthShell
      title="Welcome"
      highlight="back."
      subtitle="Sign in with your mobile number to post tasks, accept offers and chat with helpers — right where you left off."
      footer={
        <p className="text-center text-[13px] text-white/60">
          New to Kammtra?{' '}
          <Link to="/signup" className="font-bold text-white hover:underline">
            Create a free account
          </Link>
        </p>
      }
    >
      <MobileAuth />

      <div className="mt-6 flex items-center gap-3">
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-[11px] font-semibold text-white/40">WHY KAMMTRA</span>
        <div className="flex-1 h-px bg-white/10" />
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        {PERKS.map((p, i) => (
          <motion.div
            key={p.text}
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.08, duration: 0.4 }}
            className="flex items-center gap-3 bg-white/[0.07] border border-white/15 rounded-2xl px-4 py-3 backdrop-blur-sm hover:bg-white/[0.13] transition-colors duration-200"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-ember-light to-ember flex items-center justify-center shrink-0 shadow-md shadow-ember/30">
              <p.icon className="w-[18px] h-[18px] text-white" />
            </div>
            <span className="text-[13px] text-white/90 leading-snug">{p.text}</span>
          </motion.div>
        ))}
      </div>

      <p className="mt-5 text-center text-[12px] text-white/50">
        Just looking around?{' '}
        <Link to="/app" className="font-semibold text-white/80 hover:text-white hover:underline">
          Continue as guest
        </Link>
      </p>
    </AuthShell>
  )
}
