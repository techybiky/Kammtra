import { useState, useEffect } from 'react'
import { BadgeCheck, ClipboardList, LogOut, Briefcase, Check, IndianRupee, ClipboardCheck, Pencil, X, Zap, Clock, CalendarClock } from 'lucide-react'
import { motion } from 'framer-motion'
import { trpc } from '@/providers/trpc'
import { useAuth } from '@/hooks/useAuth'
import { initials, timeAgo } from '@/types'
import type { TaskItem } from '@/types'

export default function ProfileView({ requireAuth }: { requireAuth: (fn: () => void) => void }) {
  const { user, logout } = useAuth()
  const myTasksQuery = trpc.kaam.tasks.mine.useQuery(undefined, { enabled: !!user })
  const offersQuery = trpc.kaam.offers.forMyTasks.useQuery(undefined, { enabled: !!user })
  const myHelperQuery = trpc.kaam.helpers.myProfile.useQuery(undefined, { enabled: !!user })
  const acceptOffer = trpc.kaam.offers.accept.useMutation()
  const markDone = trpc.kaam.tasks.markDone.useMutation()
  const upsertHelper = trpc.kaam.helpers.upsert.useMutation()
  const utils = trpc.useUtils()

  const [showHelperForm, setShowHelperForm] = useState(false)
  const [editTask, setEditTask] = useState<TaskItem | null>(null)
  const [eTitle, setETitle] = useState('')
  const [eDesc, setEDesc] = useState('')
  const [eLocation, setELocation] = useState('')
  const [eBudget, setEBudget] = useState(300)
  const [eUrgency, setEUrgency] = useState<'now' | 'today' | 'flexible'>('today')
  const updateTask = trpc.kaam.tasks.update.useMutation()

  const openEdit = (t: TaskItem) => {
    setEditTask(t)
    setETitle(t.title)
    setEDesc(t.description)
    setELocation(t.location)
    setEBudget(t.budget)
    setEUrgency(t.urgency)
  }

  const [skills, setSkills] = useState('')
  const [rate, setRate] = useState(200)
  const [about, setAbout] = useState('')
  const [city, setCity] = useState('')

  useEffect(() => {
    if (myHelperQuery.data) {
      setSkills(myHelperQuery.data.skills)
      setRate(myHelperQuery.data.ratePerHour)
      setAbout(myHelperQuery.data.about)
      setCity(myHelperQuery.data.city)
    }
  }, [myHelperQuery.data])

  const refresh = () => {
    utils.kaam.tasks.list.invalidate()
    utils.kaam.tasks.mine.invalidate()
    utils.kaam.offers.forMyTasks.invalidate()
    utils.kaam.helpers.myProfile.invalidate()
    utils.kaam.helpers.list.invalidate()
  }

  const myTasks = myTasksQuery.data ?? []
  const myOffers = offersQuery.data ?? []
  const pendingOffers = myOffers.filter(o => o.status === 'pending')

  return (
    <div className="pb-28 md:pb-10 md:max-w-3xl md:mx-auto">
      <div className="bg-gradient-to-br from-ink-800 via-ink-700 to-ink-600 text-white px-5 pt-8 pb-14 rounded-b-[28px] md:rounded-[28px] relative overflow-hidden">
        <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-ember/20 blur-3xl" aria-hidden />
        <div className="relative flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-ember-light to-ember flex items-center justify-center font-bold text-xl shadow-ember ring-4 ring-white/10">
            {initials(user?.name ?? 'G')}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold truncate">{user?.name ?? 'Guest'}</h1>
            <div className="text-[12px] text-white/65 mt-0.5 truncate">{user?.email ?? 'Sign in to post tasks and earn'}</div>
            <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold bg-white/10 border border-white/10 rounded-full px-2 py-0.5">
              <BadgeCheck className="w-3 h-3 text-ember-light" /> {user ? 'SIGNED IN' : 'GUEST MODE'}
            </div>
          </div>
          {user && (
            <button onClick={() => logout()} aria-label="Log out"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center active:scale-90 transition-all">
              <LogOut className="w-4 h-4 text-white/80" />
            </button>
          )}
        </div>
      </div>

      <div className="mx-4 -mt-9 grid grid-cols-3 gap-2.5">
        {[
          { label: 'Tasks posted', value: String(myTasks.length), icon: ClipboardList },
          { label: 'Offers received', value: String(myOffers.length), icon: ClipboardCheck },
          { label: 'Helper mode', value: myHelperQuery.data ? 'ON' : 'OFF', icon: Briefcase },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-card border border-black/[0.04] p-3 text-center">
            <s.icon className="w-4 h-4 text-ember mx-auto" />
            <div className="text-lg font-bold text-ink mt-1">{s.value}</div>
            <div className="text-[10px] text-gray-400 leading-tight">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Offers on my tasks */}
      {pendingOffers.length > 0 && (
        <div className="mt-5 px-4">
          <h2 className="font-bold text-ink text-[15px]">Offers on your tasks</h2>
          <div className="mt-2 flex flex-col gap-2">
            {pendingOffers.map(o => (
              <div key={o.id} className="bg-white border border-ember-100 rounded-2xl p-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-ink">{o.helperName ?? 'Helper'}</div>
                    <div className="text-[11px] text-ember font-medium truncate">Re: {o.taskTitle}</div>
                    {o.message && <div className="text-[12px] text-gray-500 mt-1">{o.message}</div>}
                    <div className="text-[10px] text-gray-400 mt-1">{timeAgo(o.createdAt)}</div>
                  </div>
                  <button
                    onClick={() => acceptOffer.mutate({ id: o.id }, { onSuccess: refresh })}
                    disabled={acceptOffer.isPending}
                    className="shrink-0 ml-3 h-9 px-4 rounded-xl bg-emerald-500 text-white text-[12px] font-bold inline-flex items-center gap-1 active:scale-95 hover:bg-emerald-600 disabled:opacity-50 transition-all">
                    <Check className="w-3.5 h-3.5" strokeWidth={3} /> Accept
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My tasks */}
      <div className="mt-5 px-4">
        <h2 className="font-bold text-ink text-[15px]">Your tasks</h2>
        <div className="mt-2 flex flex-col gap-2">
          {myTasks.map(t => (
            <div key={t.id} className="bg-white border border-black/[0.04] rounded-2xl p-3.5 flex items-center justify-between shadow-sm">
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-ink truncate">{t.title}</div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  {t.offersCount} offers · ₹{t.budget.toLocaleString('en-IN')} · {timeAgo(t.createdAt)}
                </div>
              </div>
              <button onClick={() => openEdit(t)} aria-label={`Edit ${t.title}`}
                className="shrink-0 ml-2 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center active:scale-95 transition-all">
                <Pencil className="w-3.5 h-3.5 text-gray-500" />
              </button>
              {t.status === 'assigned' ? (
                <button
                  onClick={() => markDone.mutate({ id: t.id }, { onSuccess: refresh })}
                  disabled={markDone.isPending}
                  className="shrink-0 ml-3 text-[10px] font-bold text-white bg-sky-500 hover:bg-sky-600 rounded-full px-3 py-1.5 disabled:opacity-50 transition-colors">
                  MARK DONE
                </button>
              ) : t.status === 'done' ? (
                <span className="shrink-0 ml-3 text-[10px] font-bold text-gray-500 bg-gray-100 rounded-full px-2 py-1">DONE</span>
              ) : (
                <span className="shrink-0 ml-3 text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-full px-2 py-1">LIVE</span>
              )}
            </div>
          ))}
          {myTasks.length === 0 && (
            <div className="text-[12px] text-gray-400 bg-white rounded-2xl border border-black/[0.04] p-4 text-center shadow-sm">
              No tasks yet. Post your first task from the + button.
            </div>
          )}
        </div>
      </div>

      {/* Become a helper */}
      <div className="mt-5 px-4">
        <div className="bg-gradient-to-r from-ink to-ink-600 rounded-2xl p-4 text-white relative overflow-hidden">
          <div className="pointer-events-none absolute -bottom-16 -right-16 w-44 h-44 rounded-full bg-ember/20 blur-3xl" aria-hidden />
          <div className="relative flex items-center justify-between">
            <div>
              <div className="font-bold text-[15px]">Earn as a Helper</div>
              <div className="text-[12px] text-white/60 mt-0.5">
                {myHelperQuery.data ? `Listed in ${myHelperQuery.data.city} at ₹${myHelperQuery.data.ratePerHour}/hr` : 'List your skills, set your rate, get offers'}
              </div>
            </div>
            <button onClick={() => requireAuth(() => setShowHelperForm(v => !v))}
              className="h-9 px-4 rounded-xl bg-gradient-to-r from-ember-light to-ember text-white text-[12px] font-bold shrink-0 shadow-md shadow-ember/30 active:scale-95 hover:brightness-110 transition-all">
              {myHelperQuery.data ? 'Edit' : 'Start'}
            </button>
          </div>

          {showHelperForm && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="relative mt-4 flex flex-col gap-2.5">
              <input value={skills} onChange={e => setSkills(e.target.value)}
                placeholder="Skills, comma separated (e.g. Errands, Delivery)"
                aria-label="Skills"
                className="w-full bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm outline-none placeholder:text-white/40 focus:border-ember-light transition-colors" />
              <input value={city} onChange={e => setCity(e.target.value)}
                placeholder="Your city (e.g. Bengaluru)"
                aria-label="City"
                className="w-full bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm outline-none placeholder:text-white/40 focus:border-ember-light transition-colors" />
              <div className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 focus-within:border-ember-light transition-colors">
                <IndianRupee className="w-4 h-4 text-white/50" />
                <input type="number" value={rate} onChange={e => setRate(Number(e.target.value))} min={50}
                  aria-label="Hourly rate"
                  className="w-20 bg-transparent text-sm outline-none" />
                <span className="text-[12px] text-white/50">per hour</span>
              </div>
              <textarea value={about} onChange={e => setAbout(e.target.value)} rows={3}
                placeholder="Tell people why they should hire you (min 20 chars)..."
                aria-label="About you"
                className="w-full bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm outline-none placeholder:text-white/40 resize-none focus:border-ember-light transition-colors" />
              {upsertHelper.error && <div className="text-[11px] text-red-300">{upsertHelper.error.message}</div>}
              <button
                onClick={() => upsertHelper.mutate(
                  { skills, ratePerHour: rate, about, city },
                  { onSuccess: () => { setShowHelperForm(false); refresh() } },
                )}
                disabled={upsertHelper.isPending}
                className="h-11 rounded-xl bg-white text-ink font-bold text-sm active:scale-[0.98] disabled:opacity-50 transition-all">
                {upsertHelper.isPending ? 'Saving...' : 'Save helper profile'}
              </button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Edit task sheet */}
      {editTask && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center" onClick={() => setEditTask(null)}>
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            onClick={e => e.stopPropagation()}
            role="dialog" aria-label="Edit your task"
            className="w-full max-w-[430px] bg-cream rounded-t-[28px] max-h-[85vh] overflow-y-auto no-scrollbar px-5 pt-4 pb-8">
            <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" aria-hidden />
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-ink">Edit your task</h3>
              <button onClick={() => setEditTask(null)} aria-label="Close"
                className="w-9 h-9 rounded-full bg-white border border-gray-200 hover:bg-gray-50 flex items-center justify-center active:scale-95 transition-all">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <input value={eTitle} onChange={e => setETitle(e.target.value)} maxLength={70}
              aria-label="Task title"
              className="mt-4 w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-ember focus:ring-2 focus:ring-ember/20 transition-all" />
            <textarea value={eDesc} onChange={e => setEDesc(e.target.value)} rows={4}
              aria-label="Task description"
              className="mt-2.5 w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-ember focus:ring-2 focus:ring-ember/20 resize-none transition-all" />
            <input value={eLocation} onChange={e => setELocation(e.target.value)}
              aria-label="Location"
              className="mt-2.5 w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-ember focus:ring-2 focus:ring-ember/20 transition-all" />

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-gray-600">Budget</span>
                <span className="text-lg font-bold text-ember">₹{eBudget.toLocaleString('en-IN')}</span>
              </div>
              <input type="range" min={50} max={5000} step={50} value={eBudget}
                onChange={e => setEBudget(Number(e.target.value))}
                aria-label="Budget"
                className="w-full mt-3" />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {([['now', 'Right now', Zap], ['today', 'Today', Clock], ['flexible', 'Flexible', CalendarClock]] as const).map(([id, label, Icon]) => (
                <button key={id} onClick={() => setEUrgency(id)} aria-pressed={eUrgency === id}
                  className={`p-2.5 rounded-2xl border-2 text-center transition-all active:scale-[0.97] ${eUrgency === id ? 'border-ember bg-ember-50' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                  <Icon className={`w-4 h-4 mx-auto ${eUrgency === id ? 'text-ember' : 'text-gray-400'}`} />
                  <div className={`mt-1 text-[11px] font-bold ${eUrgency === id ? 'text-ember' : 'text-gray-600'}`}>{label}</div>
                </button>
              ))}
            </div>

            {updateTask.error && <div className="mt-3 text-[11px] text-red-600">{updateTask.error.message}</div>}

            <button
              onClick={() => updateTask.mutate(
                { id: editTask.id, title: eTitle, description: eDesc, location: eLocation, budget: eBudget, urgency: eUrgency },
                { onSuccess: () => { setEditTask(null); refresh() } },
              )}
              disabled={updateTask.isPending || eTitle.trim().length < 8 || eDesc.trim().length < 20}
              className="mt-5 w-full h-[50px] rounded-2xl bg-gradient-to-r from-ember-light to-ember text-white font-bold text-sm shadow-ember hover:brightness-110 disabled:opacity-50 active:scale-[0.98] transition-all">
              {updateTask.isPending ? 'Saving...' : 'Save changes'}
            </button>
          </motion.div>
        </div>
      )}

      <div className="mt-6 text-center text-[11px] text-gray-400">Kammtra v1.2 · Made in India</div>
    </div>
  )
}
