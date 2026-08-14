import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowLeft, Compass } from 'lucide-react'
import Logo from '@/components/Logo'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-ink text-white flex flex-col items-center justify-center px-6 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[560px] h-[360px] rounded-full bg-ember/[0.12] blur-[110px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative flex flex-col items-center text-center"
      >
        <Logo size="lg" tone="light" />
        <div className="mt-10 text-[88px] sm:text-[120px] font-black leading-none bg-gradient-to-r from-ember-light to-ember bg-clip-text text-transparent">
          404
        </div>
        <h1 className="mt-2 text-xl font-bold">This page wandered off</h1>
        <p className="mt-2 text-[14px] text-white/55 max-w-xs leading-relaxed">
          The page you're looking for doesn't exist — but there are plenty of tasks and helpers waiting for you.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Link
            to="/"
            className="h-[50px] px-7 rounded-2xl bg-gradient-to-r from-ember-light to-ember text-white font-bold text-[14px] shadow-ember hover:brightness-110 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
          <Link
            to="/app"
            className="h-[50px] px-7 rounded-2xl bg-white/[0.07] border border-white/15 text-white font-bold text-[14px] hover:bg-white/[0.14] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
          >
            <Compass className="w-4 h-4" /> Explore tasks
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
