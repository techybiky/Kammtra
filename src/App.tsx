import { useState } from 'react'
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import BottomNav, { type Tab } from './components/BottomNav'
import HomeView from './views/HomeView'
import HelpersView from './views/HelpersView'
import PostView from './views/PostView'
import MessagesView from './views/MessagesView'
import ProfileView from './views/ProfileView'
import TaskDetail from './components/TaskDetail'
import HelperDetail from './components/HelperDetail'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import NotFound from './pages/NotFound'
import { trpc } from './providers/trpc'
import { useAuth } from './hooks/useAuth'
import Logo from './components/Logo'
import type { TaskItem, HelperItem } from './types'

const pageVariants = {
  initial: { opacity: 0, y: 24, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit:    { opacity: 0, y: -16, scale: 0.98 },
}

function AnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  )
}

function MainApp() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('home')
  const [openTask, setOpenTask] = useState<TaskItem | null>(null)
  const [openHelper, setOpenHelper] = useState<HelperItem | null>(null)

  const tasksQuery = trpc.kaam.tasks.list.useQuery(
    { category: 'all', sort: 'new' },
    { refetchInterval: 15000, staleTime: 20000, placeholderData: (prev) => prev },
  )
  const helpersQuery = trpc.kaam.helpers.list.useQuery(undefined, {
    refetchInterval: 30000,
    staleTime: 60000,
    placeholderData: (prev) => prev,
  })
  const convosQuery = trpc.kaam.chat.conversations.useQuery(undefined, {
    refetchInterval: 8000,
  })

  const tasks: TaskItem[] = (tasksQuery.data ?? []).map(t => ({
    ...t,
    mine: user?.id === t.userId,
  }))
  const helpers: HelperItem[] = (helpersQuery.data ?? []).map(h => ({
    ...h,
    name: h.name ?? 'Helper',
    skills: h.skills.split(',').map(s => s.trim()).filter(Boolean),
  }))

  // Guests can browse, but posting / offering / chatting requires a
  // verified mobile number — send them through onboarding first.
  const requireAuth = (fn: () => void) => {
    if (!user) {
      navigate('/login')
      return
    }
    fn()
  }

  const unread = convosQuery.data?.reduce((sum, c) => sum + (c.unread ?? 0), 0) ?? 0

  const NAV_ITEMS: { id: Tab; label: string }[] = [
    { id: 'home', label: 'Tasks' },
    { id: 'helpers', label: 'Helpers' },
    { id: 'messages', label: 'Chats' },
    { id: 'profile', label: 'Profile' },
  ]

  return (
    <div className="min-h-screen bg-cream">
      {/* Desktop / tablet top navigation — matches Landing/Login dark theme */}
      <header className="hidden md:block sticky top-0 z-40 bg-gradient-to-r from-ink-800 via-ink-700 to-ink-800 text-white border-b border-white/10 shadow-lg shadow-black/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" aria-label="Kammtra home" className="shrink-0">
            <Logo size="sm" tone="light" />
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1">
            {NAV_ITEMS.map(({ id, label }) => {
              const active = tab === id
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-4 py-2 rounded-full text-[13.5px] font-semibold transition-colors ${
                    active ? 'text-white' : 'text-white/55 hover:text-white/85'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="topnav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white/10 border border-white/15"
                    />
                  )}
                  <span className="relative inline-flex items-center gap-1.5">
                    {label}
                    {id === 'messages' && unread > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-ember text-white text-[10px] font-bold inline-flex items-center justify-center">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => requireAuth(() => setTab('post'))}
              className="h-10 px-4 rounded-xl bg-gradient-to-r from-ember-light to-ember text-white text-[13.5px] font-bold shadow-ember hover:brightness-110 active:scale-[0.98] transition-all"
            >
              + Post a task
            </button>
            {user ? (
              <button
                onClick={() => setTab('profile')}
                className="w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-sm font-bold text-white hover:bg-white/15 transition-colors"
                aria-label="Your profile"
              >
                {user.name?.charAt(0).toUpperCase() ?? '?'}
              </button>
            ) : (
              <Link
                to="/login"
                className="h-10 px-4 rounded-xl border border-white/20 text-white/85 text-[13.5px] font-semibold inline-flex items-center hover:bg-white/10 transition-colors"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Content — full-bleed on mobile, wide centered column on desktop */}
      <div className="w-full md:max-w-6xl md:mx-auto md:px-6 md:py-6 min-h-screen md:min-h-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {tab === 'home' && <HomeView tasks={tasks} loading={tasksQuery.isLoading} onOpenTask={setOpenTask} />}
            {tab === 'helpers' && <HelpersView helpers={helpers} loading={helpersQuery.isLoading} onOpenHelper={setOpenHelper} />}
            {tab === 'post' && <PostView onPosted={() => { tasksQuery.refetch(); setTab('home') }} requireAuth={requireAuth} />}
            {tab === 'messages' && <MessagesView requireAuth={requireAuth} />}
            {tab === 'profile' && <ProfileView requireAuth={requireAuth} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Mobile-only bottom navigation */}
      <div className="md:hidden">
        <BottomNav tab={tab} setTab={(t) => setTab(t)} unread={unread} />
      </div>

      <AnimatePresence>
        {openTask && <TaskDetail task={openTask} onClose={() => setOpenTask(null)} requireAuth={requireAuth} onChanged={() => tasksQuery.refetch()} />}
        {openHelper && <HelperDetail helper={openHelper} onClose={() => setOpenHelper(null)} requireAuth={requireAuth} onOpenChat={() => { setOpenHelper(null); setTab('messages') }} />}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<AnimatedPage><Landing /></AnimatedPage>} />
        <Route path="/app" element={<AnimatedPage><MainApp /></AnimatedPage>} />
        <Route path="/login" element={<AnimatedPage><Login /></AnimatedPage>} />
        <Route path="/signup" element={<AnimatedPage><Signup /></AnimatedPage>} />
        <Route path="*" element={<AnimatedPage><NotFound /></AnimatedPage>} />
      </Routes>
    </AnimatePresence>
  )
}
