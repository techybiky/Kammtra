import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import {
  ArrowRight, BadgeCheck, Bell, Check, ChevronRight, ClipboardList, GraduationCap,
  ClipboardCheck, HeartHandshake, Home, Laptop, MapPin, Menu, MessageCircle, Package,
  PartyPopper, Search, ShieldCheck, ShoppingBag, Sparkles, Star, TrendingUp,
  Users, Wallet, Wrench, X, Zap, Clock,
} from 'lucide-react'
import Logo from '@/components/Logo'

/* ---------------------------------- data --------------------------------- */

const CATEGORIES = [
  { icon: ShoppingBag, label: 'Errands', from: '₹150' },
  { icon: Package, label: 'Pickup & Drop', from: '₹120' },
  { icon: Home, label: 'Home Help', from: '₹250' },
  { icon: Wrench, label: 'Repairs', from: '₹300' },
  { icon: Laptop, label: 'Tech Help', from: '₹400' },
  { icon: GraduationCap, label: 'Tutoring', from: '₹350' },
  { icon: HeartHandshake, label: 'Elder Care', from: '₹300' },
  { icon: PartyPopper, label: 'Events', from: '₹500' },
]

const STEPS = [
  {
    n: '01', icon: ClipboardList, title: 'Post your task',
    text: 'Describe what you need, set your budget and location. Takes under a minute.',
  },
  {
    n: '02', icon: Users, title: 'Get real offers',
    text: 'Nearby helpers respond with their price and message — usually within minutes.',
  },
  {
    n: '03', icon: ClipboardCheck, title: 'Pick, chat, done',
    text: 'Accept the best offer, chat to agree details, pay only when the job is done.',
  },
]

const EARN_POINTS = [
  'No role lock-in — be a helper today, a poster tomorrow',
  'Set your own skills, city and hourly rate',
  'Get discovered by people near you',
  'Chat directly and agree your price before you start',
]

const TESTIMONIALS = [
  {
    name: 'Priya S.', role: 'Posted 12 tasks', initials: 'PS',
    quote: 'Got my apartment deep-cleaned same day. Three offers in ten minutes — I picked the best one and chatted right away.',
  },
  {
    name: 'Arjun M.', role: 'Helper · Bengaluru', initials: 'AM',
    quote: 'I do deliveries on weekends. Kammtra paid for my bike service in the first month itself.',
  },
  {
    name: 'Rahul K.', role: 'Posted 8 tasks', initials: 'RK',
    quote: 'Needed a laptop fixed before a client call. A tech helper was at my door in 40 minutes. Unreal.',
  },
]

const STATS = [
  { value: '12k+', label: 'tasks completed' },
  { value: '4.8★', label: 'average rating' },
  { value: '~9 min', label: 'to first offer' },
  { value: '₹0', label: 'to join' },
]

/* -------------------------------- variants ------------------------------- */

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' } }),
}

const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
}

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.45, ease: 'easeOut' } },
}

/* ------------------------------ tiny pieces ------------------------------ */

function PhoneMockup() {
  return (
    <div className="relative mx-auto w-[280px] sm:w-[300px]">
      <div className="absolute -inset-10 bg-ember/15 blur-3xl rounded-full" />
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        className="relative rounded-[36px] border-[6px] border-white/15 bg-[#f8fafc] shadow-2xl shadow-black/40 overflow-hidden animate-float-slow"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-ink-800 rounded-b-2xl z-10" />
        <div className="bg-gradient-to-br from-ink-800 via-ink-700 to-ink-600 px-4 pt-9 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1 text-white/60 text-[10px]">
                <MapPin className="w-3 h-3 text-ember-light" /> Bengaluru
              </div>
              <div className="text-white font-bold text-sm mt-0.5">Kammtra</div>
            </div>
            <div className="relative w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Bell className="w-4 h-4 text-white/80" />
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-ember text-white text-[8px] font-bold flex items-center justify-center ring-2 ring-ink-700">3</span>
            </div>
          </div>
          <div className="mt-3 bg-white rounded-xl px-3 py-2.5 flex items-center gap-2 shadow-lg shadow-black/20">
            <Search className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-[11px] text-gray-400">Try plumber, pickup, tuition…</span>
          </div>
        </div>
        <div className="px-3 py-3 flex flex-col gap-2.5">
          {[
            { icon: Zap, tag: 'Right now', tagCls: 'bg-red-50 text-red-600', title: 'Pick up documents from HSR Layout', price: '₹250', offers: 4 },
            { icon: Clock, tag: 'Today', tagCls: 'bg-amber-50 text-amber-600', title: 'Assemble IKEA study table', price: '₹600', offers: 7 },
            { icon: Wrench, tag: 'Flexible', tagCls: 'bg-emerald-50 text-emerald-600', title: 'Fix leaking kitchen tap', price: '₹450', offers: 3 },
          ].map((t, i) => (
            <motion.div
              key={t.title}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.18, duration: 0.5, ease: 'easeOut' }}
              className="bg-white rounded-2xl p-3 shadow-sm border border-black/[0.04] hover:shadow-md transition-shadow duration-300"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-[11px] font-semibold text-ink leading-snug flex-1">{t.title}</div>
                <div className="text-[13px] font-bold text-ember">{t.price}</div>
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full ${t.tagCls}`}>
                  <t.icon className="w-2.5 h-2.5" /> {t.tag}
                </span>
                <span className="text-[9px] text-gray-400">{t.offers} offers</span>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="px-4 pb-4">
          <div className="rounded-2xl bg-ink px-3 py-2.5 flex items-center justify-between">
            {[Home, Users, MessageCircle, Star].map((Icon, i) => (
              <Icon key={i} className={`w-4 h-4 ${i === 0 ? 'text-ember-light' : 'text-white/40'}`} />
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.6, type: 'spring', stiffness: 200, damping: 16 }}
        className="absolute -left-6 sm:-left-14 top-24 bg-white rounded-2xl shadow-xl shadow-black/20 border border-black/[0.05] px-3 py-2.5 flex items-center gap-2"
      >
        <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center">
          <Check className="w-4 h-4 text-emerald-600" strokeWidth={3} />
        </div>
        <div>
          <div className="text-[10px] font-bold text-ink">Offer accepted</div>
          <div className="text-[9px] text-gray-400">Suresh is on the way</div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.9, type: 'spring', stiffness: 200, damping: 16 }}
        className="absolute -right-4 sm:-right-12 bottom-28 bg-ink-800 rounded-2xl shadow-xl shadow-black/30 border border-white/10 px-3 py-2.5 flex items-center gap-2"
      >
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-ember-light to-ember flex items-center justify-center">
          <Wallet className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="text-[10px] font-bold text-white">+ ₹600 earned</div>
          <div className="text-[9px] text-white/50">IKEA assembly · today</div>
        </div>
      </motion.div>
    </div>
  )
}

/* --------------------------------- page ---------------------------------- */

export default function Landing() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const goApp = () => navigate('/app')

  return (
    <div className="min-h-screen bg-ink text-white overflow-x-clip">

      {/* ambient glow */}
      <div className="pointer-events-none fixed inset-0" aria-hidden>
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full bg-ember/[0.13] blur-[120px]" />
        <div className="absolute top-[45%] -left-40 w-[420px] h-[420px] rounded-full bg-ink-600/40 blur-[100px]" />
        <div className="absolute bottom-0 -right-32 w-[380px] h-[380px] rounded-full bg-ember/[0.08] blur-[100px]" />
      </div>

      {/* ================================ NAV ================================ */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'bg-ink/85 backdrop-blur-xl border-b border-white/[0.06] shadow-lg shadow-black/20' : 'bg-transparent'}`}>
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" aria-label="Kammtra home">
            <Logo tone="light" />
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-[13px] font-semibold text-white/60">
            <a href="#categories" className="hover:text-white transition-colors duration-200">Categories</a>
            <a href="#how" className="hover:text-white transition-colors duration-200">How it works</a>
            <a href="#earn" className="hover:text-white transition-colors duration-200">Earn money</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <button onClick={goApp}
              className="h-10 px-5 rounded-full bg-gradient-to-r from-ember-light to-ember text-white text-[13px] font-bold shadow-ember active:scale-95 hover:scale-105 hover:brightness-110 transition-all duration-200 inline-flex items-center gap-1.5">
              Open app <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => setMenuOpen(v => !v)} aria-label="Toggle menu"
              className="md:hidden w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center active:scale-90 transition-transform duration-200">
              {menuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden bg-ink/95 backdrop-blur-xl border-t border-white/[0.06] overflow-hidden">
              <div className="px-5 py-4 flex flex-col gap-1 text-[15px] font-semibold text-white">
                <motion.a href="#categories" onClick={() => setMenuOpen(false)} className="py-2.5 hover:pl-2 hover:text-ember-light transition-all duration-200" initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.05 }}>Categories</motion.a>
                <motion.a href="#how" onClick={() => setMenuOpen(false)} className="py-2.5 hover:pl-2 hover:text-ember-light transition-all duration-200" initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>How it works</motion.a>
                <motion.a href="#earn" onClick={() => setMenuOpen(false)} className="py-2.5 hover:pl-2 hover:text-ember-light transition-all duration-200" initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15 }}>Earn money</motion.a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ================================ HERO =============================== */}
      <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="relative max-w-6xl mx-auto px-5 grid lg:grid-cols-2 gap-14 items-center">
          <div className="text-center lg:text-left">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-white/[0.07] border border-white/15 rounded-full pl-1.5 pr-3.5 py-1.5 shadow-sm backdrop-blur-sm">
              <span className="bg-gradient-to-r from-ember-light to-ember text-white text-[10px] font-bold px-2 py-0.5 rounded-full">NEW</span>
              <span className="text-[12px] font-semibold text-white/85">One account — post tasks & earn money</span>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
              className="mt-5 text-[42px] leading-[1.05] sm:text-6xl font-black tracking-tight text-white text-balance">
              Any task.
              <br />
              <span className="bg-gradient-to-r from-ember-light to-ember bg-clip-text text-transparent">Done today.</span>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
              className="mt-5 text-[15px] sm:text-lg text-white/65 leading-relaxed max-w-md mx-auto lg:mx-0">
              Post what you need and get offers from trusted local helpers in minutes — or flip to helper mode and earn on your own schedule.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
              className="mt-8 flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start">
              <button onClick={goApp}
                className="w-full sm:w-auto h-[52px] px-7 rounded-2xl bg-gradient-to-r from-ember-light to-ember text-white font-bold text-[15px] shadow-ember active:scale-[0.97] hover:scale-[1.02] hover:brightness-110 transition-all duration-300 inline-flex items-center justify-center gap-2">
                Open app <ArrowRight className="w-[18px] h-[18px]" />
              </button>
              <a href="#how"
                className="w-full sm:w-auto h-[52px] px-7 rounded-2xl bg-white/[0.07] border border-white/15 text-white font-bold text-[15px] active:scale-[0.97] hover:bg-white/[0.14] hover:scale-[1.02] transition-all duration-300 inline-flex items-center justify-center gap-2 backdrop-blur-sm">
                See how it works
              </a>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
              className="mt-6 flex items-center gap-2 justify-center lg:justify-start text-[12px] text-white/50 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Free to join · No card needed · Cancel anytime
            </motion.div>
          </div>

          <PhoneMockup />
        </div>
      </section>

      {/* ================================ STATS ============================== */}
      <section className="relative border-y border-white/[0.07]">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="max-w-6xl mx-auto px-5 py-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {STATS.map((s, i) => (
            <motion.div key={s.label} variants={scaleIn} custom={i}
              className="text-center bg-white/[0.05] backdrop-blur-sm rounded-2xl py-5 border border-white/[0.08] hover:bg-white/[0.09] hover:scale-[1.03] transition-all duration-300">
              <div className="text-2xl sm:text-3xl font-black text-white">{s.value}</div>
              <div className="text-[12px] text-white/50 font-medium mt-1">{s.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ============================= CATEGORIES ============================ */}
      <section id="categories" className="relative py-16 sm:py-24 scroll-mt-16">
        <div className="max-w-6xl mx-auto px-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-lg mx-auto">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-ember-light bg-ember/10 border border-ember/20 rounded-full px-3 py-1">
              <Sparkles className="w-3.5 h-3.5" /> CATEGORIES
            </div>
            <h2 className="mt-4 text-3xl sm:text-4xl font-black tracking-tight text-white text-balance">Whatever you need, someone's nearby</h2>
            <p className="mt-3 text-white/60 text-[15px]">From a quick pickup to a full house clean — post it and watch the offers roll in.</p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CATEGORIES.map((c, i) => (
              <motion.button
                key={c.label}
                variants={fadeUp}
                custom={i}
                onClick={() => navigate('/app')}
                className="group bg-cream rounded-2xl p-4 shadow-card hover:shadow-lift hover:-translate-y-1 transition-all duration-300 text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-ember-50 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-ember-light group-hover:to-ember transition-all duration-300">
                  <c.icon className="w-5 h-5 text-ember group-hover:text-white transition-colors duration-300" />
                </div>
                <div className="mt-3 text-[14px] font-bold text-ink">{c.label}</div>
                <div className="mt-0.5 flex items-center justify-between">
                  <span className="text-[11px] text-gray-400">from {c.from}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-ember group-hover:translate-x-1 transition-all duration-300" />
                </div>
              </motion.button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ============================= HOW IT WORKS ========================== */}
      <section id="how" className="relative py-16 sm:py-24 overflow-hidden scroll-mt-16">
        <div className="relative max-w-6xl mx-auto px-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-lg mx-auto">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-ember-light bg-ember/10 border border-ember/20 rounded-full px-3 py-1">
              <TrendingUp className="w-3.5 h-3.5" /> HOW IT WORKS
            </div>
            <h2 className="mt-4 text-3xl sm:text-4xl font-black tracking-tight text-white">Three steps. Zero hassle.</h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="mt-12 grid sm:grid-cols-3 gap-4">
            {STEPS.map((s, i) => (
              <motion.div key={s.n} variants={fadeUp} custom={i}
                className="relative bg-white/[0.05] border border-white/[0.09] rounded-3xl p-6 backdrop-blur-sm hover:bg-white/[0.09] hover:border-white/[0.16] hover:-translate-y-1 transition-all duration-300">
                <div className="text-[40px] font-black text-white/[0.12] leading-none">{s.n}</div>
                <div className="mt-4 w-11 h-11 rounded-2xl bg-gradient-to-br from-ember-light to-ember flex items-center justify-center shadow-ember">
                  <s.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-[13px] text-white/60 leading-relaxed">{s.text}</p>
                {i < 2 && <ArrowRight className="hidden sm:block absolute top-1/2 -right-4 w-5 h-5 text-white/25 -translate-y-1/2" />}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ================================ EARN =============================== */}
      <section id="earn" className="relative py-16 sm:py-24 scroll-mt-16">
        <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-3 py-1">
              <Wallet className="w-3.5 h-3.5" /> EARN MONEY
            </div>
            <h2 className="mt-4 text-3xl sm:text-4xl font-black tracking-tight leading-tight text-white text-balance">
              Your free hours are worth <span className="text-emerald-300">real money</span>
            </h2>
            <p className="mt-4 text-white/60 text-[15px] leading-relaxed">
              The same account that posts tasks can earn from them. No separate app, no interviews, no lock-in.
            </p>
            <motion.ul
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-6 flex flex-col gap-3">
              {EARN_POINTS.map(p => (
                <motion.li key={p} variants={fadeUp} className="flex items-start gap-3">
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-emerald-400/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-emerald-300" strokeWidth={3} />
                  </span>
                  <span className="text-[14px] text-white/75">{p}</span>
                </motion.li>
              ))}
            </motion.ul>
            <motion.button onClick={goApp}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="mt-8 inline-flex items-center gap-2 h-[52px] px-7 rounded-2xl bg-white text-ink font-bold text-[15px] shadow-xl shadow-black/25 hover:shadow-2xl transition-shadow duration-300">
              Start earning <ArrowRight className="w-[18px] h-[18px]" />
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6 }}
            className="relative">
            <div className="absolute -inset-6 bg-ember/10 rounded-[40px] blur-2xl" />
            <div className="relative bg-cream rounded-[28px] shadow-lift p-6 hover:shadow-2xl transition-shadow duration-300">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold">AM</div>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5 font-bold text-[15px] text-ink">Arjun Mehta <BadgeCheck className="w-4 h-4 text-sky-500" /></div>
                  <div className="text-[12px] text-gray-400">Helper · Deliveries & errands · Bengaluru</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-gray-400">Rate</div>
                  <div className="font-bold text-emerald-600">₹250/hr</div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2.5">
                {[
                  { label: 'This week', value: '₹3,150', icon: Wallet },
                  { label: 'Jobs done', value: '47', icon: BadgeCheck },
                  { label: 'Rating', value: '4.9★', icon: Star },
                ].map(s => (
                  <div key={s.label} className="bg-white rounded-2xl p-3 text-center border border-black/[0.04] hover:border-ember/20 hover:bg-ember-50/50 transition-all duration-300">
                    <s.icon className="w-4 h-4 text-emerald-500 mx-auto" />
                    <div className="mt-1 font-bold text-[15px] text-ink">{s.value}</div>
                    <div className="text-[10px] text-gray-400">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 bg-emerald-50 border border-emerald-100 rounded-2xl px-4 py-3 flex items-center gap-3">
                <MessageCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="text-[12px] text-emerald-800">
                  <span className="font-bold">New offer nearby:</span> "Pick up a parcel from Indiranagar" — ₹220, 2.3 km away
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================ TESTIMONIALS =========================== */}
      <section className="relative py-16 sm:py-24 border-y border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-lg mx-auto">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-ember-light bg-ember/10 border border-ember/20 rounded-full px-3 py-1">
              <Star className="w-3.5 h-3.5" /> LOVED BY BOTH SIDES
            </div>
            <h2 className="mt-4 text-3xl sm:text-4xl font-black tracking-tight text-white">People who post, people who earn</h2>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="mt-10 grid sm:grid-cols-3 gap-4">
            {TESTIMONIALS.map((t, i) => (
              <motion.figure key={t.name} variants={fadeUp} custom={i}
                className="bg-cream rounded-3xl shadow-card p-6 flex flex-col hover:shadow-lift hover:-translate-y-1 transition-all duration-300">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <blockquote className="mt-4 text-[14px] text-gray-600 leading-relaxed flex-1">"{t.quote}"</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ember-light to-ember flex items-center justify-center text-white text-[13px] font-bold shadow-md shadow-ember/30">{t.initials}</div>
                  <div>
                    <div className="text-[13px] font-bold text-ink">{t.name}</div>
                    <div className="text-[11px] text-gray-400">{t.role}</div>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ================================ CTA ================================ */}
      <section className="relative py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-5">
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-ink-700 via-ink-800 to-ink-900 border border-white/10 px-6 py-14 sm:px-14 text-center shadow-lift">
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] h-[280px] rounded-full bg-ember/20 blur-[90px]" aria-hidden />
            <div className="relative">
              <Logo size="lg" tone="light" className="justify-center" />
              <h2 className="mt-6 text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight text-balance">
                Ready when you are.<br className="sm:hidden" /> Free forever to join.
              </h2>
              <p className="mt-4 text-white/60 text-[15px] max-w-md mx-auto">
                Post your first task or list your first skill — it takes less than a minute.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <motion.button onClick={goApp}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="w-full sm:w-auto h-[52px] px-8 rounded-2xl bg-gradient-to-r from-ember-light to-ember text-white font-bold text-[15px] shadow-ember hover:brightness-110 transition-all duration-300 inline-flex items-center justify-center gap-2">
                  Open app <ArrowRight className="w-[18px] h-[18px]" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =============================== FOOTER ============================== */}
      <footer className="relative border-t border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-5 py-10 flex flex-col sm:flex-row items-center justify-between gap-5">
          <Link to="/" aria-label="Kammtra home">
            <Logo tone="light" />
          </Link>
          <div className="flex items-center gap-6 text-[13px] font-semibold text-white/50">
            <a href="#categories" className="hover:text-white transition-colors duration-200">Categories</a>
            <a href="#how" className="hover:text-white transition-colors duration-200">How it works</a>
            <a href="#earn" className="hover:text-white transition-colors duration-200">Earn</a>
          </div>
          <div className="text-[12px] text-white/35">© {new Date().getFullYear()} Kammtra · Made in India</div>
        </div>
      </footer>
    </div>
  )
}
