import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Logo from '@/components/Logo'

export default function AuthShell({
  title,
  highlight,
  subtitle,
  children,
  footer,
}: {
  title: string
  highlight?: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="min-h-screen bg-ink flex relative">
      {/* ambient glow */}
      <div className="pointer-events-none fixed inset-0" aria-hidden>
        <div className="absolute -top-32 right-0 w-[520px] h-[380px] rounded-full bg-ember/[0.12] blur-[110px]" />
        <div className="absolute bottom-0 -left-32 w-[420px] h-[420px] rounded-full bg-ink-600/40 blur-[100px]" />
      </div>

      {/* brand panel — desktop only */}
      <div className="hidden lg:flex w-[46%] relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-ember/[0.08] blur-3xl" />
          <div className="absolute bottom-0 -left-24 w-[360px] h-[360px] rounded-full bg-white/[0.04] blur-3xl" />
        </div>
        <Link to="/" className="relative w-fit" aria-label="Kammtra home">
          <Logo tone="light" />
        </Link>

        <div className="relative">
          <div className="text-4xl xl:text-5xl font-black text-white leading-tight tracking-tight">
            One account.<br />
            <span className="bg-gradient-to-r from-ember-light to-ember bg-clip-text text-transparent">Two superpowers.</span>
          </div>
          <p className="mt-4 text-white/55 text-[15px] leading-relaxed max-w-sm">
            <span className="text-white font-semibold">Get help</span> when you need it,{' '}
            <span className="text-white font-semibold">earn money</span> when you're free.
            No role lock-in, ever.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 max-w-sm">
            {[
              { v: '12k+', l: 'tasks done' },
              { v: '~9 min', l: 'to first offer' },
              { v: '4.8★', l: 'avg rating' },
              { v: '₹0', l: 'to join' },
            ].map(s => (
              <div key={s.l} className="bg-white/[0.06] border border-white/10 rounded-2xl px-4 py-3 hover:bg-white/[0.12] hover:scale-[1.03] transition-all duration-300">
                <div className="text-xl font-black text-white">{s.v}</div>
                <div className="text-[11px] text-white/45 mt-0.5">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative text-[12px] text-white/30">
          © {new Date().getFullYear()} Kammtra · Made in India
        </div>
      </div>

      {/* form panel */}
      <div className="flex-1 flex flex-col min-h-screen relative">
        <div className="relative px-5 pt-5 sm:px-8 flex items-center justify-between">
          <Link to="/" aria-label="Back to home"
            className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center active:scale-90 hover:bg-white/[0.16] hover:scale-105 transition-all duration-200">
            <ArrowLeft className="w-[18px] h-[18px] text-white" />
          </Link>
          <Link to="/" className="lg:hidden" aria-label="Kammtra home">
            <Logo size="sm" tone="light" />
          </Link>
          <div className="w-10" />
        </div>

        <div className="relative flex-1 flex items-center justify-center px-5 sm:px-8 py-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-[400px]"
          >
            <h1 className="text-[32px] sm:text-4xl font-black leading-tight text-white tracking-tight">
              {title}{highlight && <> <span className="bg-gradient-to-r from-ember-light to-ember bg-clip-text text-transparent">{highlight}</span></>}
            </h1>
            <p className="mt-3 text-white/55 text-[15px] leading-relaxed">{subtitle}</p>

            <div className="mt-8">{children}</div>

            <div className="mt-6">{footer}</div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
