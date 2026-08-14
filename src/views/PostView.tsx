import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Sparkles, ShoppingBag, Package, Home, Wrench, Laptop, GraduationCap, HeartHandshake, PartyPopper, MapPin, Zap, Clock, CalendarClock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { CATEGORIES } from '@/data/categories'
import { trpc } from '@/providers/trpc'

const ICONS: Record<string, typeof Sparkles> = {
  Sparkles, ShoppingBag, Package, Home, Wrench, Laptop, GraduationCap, HeartHandshake, PartyPopper,
}

const URGENCY_OPTS = [
  { id: 'now', label: 'Right now', desc: 'Need help within the hour', icon: Zap },
  { id: 'today', label: 'Today', desc: 'Anytime before tonight', icon: Clock },
  { id: 'flexible', label: 'Flexible', desc: 'Pick a day that works', icon: CalendarClock },
] as const

const SUGGESTED = [100, 200, 350, 500, 800]

const STEP_LABELS = ['Category', 'Details', 'Budget']

export default function PostView({ onPosted, requireAuth }: { onPosted: () => void; requireAuth: (fn: () => void) => void }) {
  const [step, setStep] = useState(0)
  const [category, setCategory] = useState('')
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [location, setLocation] = useState('')
  const [budget, setBudget] = useState(300)
  const [urgency, setUrgency] = useState<'now' | 'today' | 'flexible'>('today')
  const [done, setDone] = useState(false)

  const createTask = trpc.kaam.tasks.create.useMutation()
  const utils = trpc.useUtils()

  const canNext =
    (step === 0 && category !== '') ||
    (step === 1 && title.trim().length >= 8 && desc.trim().length >= 20) ||
    (step === 2 && location.trim().length >= 3 && budget >= 50)

  const submit = () => {
    requireAuth(() => {
      createTask.mutate(
        { title: title.trim(), category, description: desc.trim(), budget, location: location.trim(), urgency },
        {
          onSuccess: () => {
            utils.kaam.tasks.list.invalidate()
            utils.kaam.tasks.mine.invalidate()
            setDone(true)
            setTimeout(() => onPosted(), 1600)
          },
        },
      )
    })
  }

  if (done) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-8 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}
          className="w-20 h-20 rounded-full bg-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-500/30">
          <Check className="w-10 h-10 text-white" strokeWidth={3} />
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="mt-5 text-xl font-bold text-ink">Your task is live!</motion.h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="mt-2 text-sm text-gray-500">Every helper on Kammtra can now see it and send you offers.</motion.p>
      </div>
    )
  }

  return (
    <div className="pb-28 md:pb-10 px-4 pt-6 md:max-w-2xl md:mx-auto">
      <h1 className="text-xl font-bold text-ink">Post a Task</h1>
      <p className="text-[13px] text-gray-500 mt-0.5">Get help from real people, in minutes</p>

      <div className="mt-4 flex items-center gap-1.5" aria-label={`Step ${step + 1} of 3: ${STEP_LABELS[step]}`}>
        {[0, 1, 2].map(i => (
          <div key={i} className="flex-1">
            <div className={`h-1.5 rounded-full transition-colors duration-300 ${i <= step ? 'bg-gradient-to-r from-ember-light to-ember' : 'bg-gray-200'}`} />
            <div className={`mt-1.5 text-[10px] font-semibold transition-colors ${i === step ? 'text-ember' : 'text-gray-400'}`}>{STEP_LABELS[i]}</div>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="s0" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="mt-6">
            <h2 className="font-semibold text-[15px] text-ink">What kind of help do you need?</h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {CATEGORIES.filter(c => c.id !== 'all').map(c => {
                const Icon = ICONS[c.icon]
                const active = category === c.id
                return (
                  <button key={c.id} onClick={() => setCategory(c.id)} aria-pressed={active}
                    className={`flex items-center gap-2.5 p-3.5 rounded-2xl border-2 text-left transition-all active:scale-[0.97] ${
                      active ? 'border-ember bg-ember-50 shadow-sm shadow-ember/10' : 'border-gray-100 bg-white hover:border-gray-200'
                    }`}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${active ? 'bg-gradient-to-br from-ember-light to-ember text-white shadow-sm shadow-ember/30' : 'bg-gray-100 text-gray-500'}`}>
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <span className={`text-[13px] font-semibold ${active ? 'text-ember' : 'text-gray-700'}`}>{c.label}</span>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="s1" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="mt-6">
            <h2 className="font-semibold text-[15px] text-ink">Describe your task</h2>
            <input value={title} onChange={e => setTitle(e.target.value)} maxLength={70}
              placeholder="e.g. Pick up groceries from DMart"
              aria-label="Task title"
              className="mt-4 w-full bg-white border border-gray-200 rounded-2xl px-4 py-3.5 text-sm outline-none focus:border-ember focus:ring-2 focus:ring-ember/20 transition-all" />
            <div className={`mt-1 text-right text-[11px] ${title.trim().length >= 8 ? 'text-emerald-600' : 'text-gray-400'}`}>{title.length}/70 (min 8)</div>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={5}
              placeholder="Add details: what exactly needs to be done, any instructions, things to bring..."
              aria-label="Task description"
              className="mt-2 w-full bg-white border border-gray-200 rounded-2xl px-4 py-3.5 text-sm outline-none focus:border-ember focus:ring-2 focus:ring-ember/20 resize-none transition-all" />
            <div className={`mt-1 text-right text-[11px] ${desc.trim().length >= 20 ? 'text-emerald-600' : 'text-gray-400'}`}>{desc.length} chars (min 20)</div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="s2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="mt-6">
            <h2 className="font-semibold text-[15px] text-ink">Location, budget and timing</h2>
            <div className="mt-4 relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
              <input value={location} onChange={e => setLocation(e.target.value)}
                placeholder="e.g. Koramangala, Bengaluru"
                aria-label="Location"
                className="w-full bg-white border border-gray-200 rounded-2xl pl-10 pr-4 py-3.5 text-sm outline-none focus:border-ember focus:ring-2 focus:ring-ember/20 transition-all" />
            </div>

            <div className="mt-5 bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-gray-600">Your budget</span>
                <span className="text-xl font-bold text-ember">₹{budget.toLocaleString('en-IN')}</span>
              </div>
              <input type="range" min={50} max={5000} step={50} value={budget}
                onChange={e => setBudget(Number(e.target.value))}
                aria-label="Budget"
                className="w-full mt-3" />
              <div className="mt-3 flex gap-2 flex-wrap">
                {SUGGESTED.map(v => (
                  <button key={v} onClick={() => setBudget(v)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all active:scale-95 ${budget === v ? 'bg-ember text-white border-ember shadow-sm shadow-ember/30' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>
                    ₹{v}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <span className="text-[13px] font-semibold text-gray-600">When do you need it?</span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {URGENCY_OPTS.map(u => {
                  const Icon = u.icon
                  const active = urgency === u.id
                  return (
                    <button key={u.id} onClick={() => setUrgency(u.id)} aria-pressed={active}
                      className={`p-3 rounded-2xl border-2 text-center transition-all active:scale-[0.97] ${active ? 'border-ember bg-ember-50 shadow-sm shadow-ember/10' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                      <Icon className={`w-5 h-5 mx-auto ${active ? 'text-ember' : 'text-gray-400'}`} />
                      <div className={`mt-1 text-[12px] font-bold ${active ? 'text-ember' : 'text-gray-700'}`}>{u.label}</div>
                      <div className="text-[10px] text-gray-400 leading-tight mt-0.5">{u.desc}</div>
                    </button>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {createTask.error && (
        <div className="mt-4 text-[12px] text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
          {createTask.error.message}
        </div>
      )}

      <div className="mt-8 flex gap-3">
        {step > 0 && (
          <button onClick={() => setStep(step - 1)}
            className="h-[52px] px-5 rounded-2xl border border-gray-200 bg-white text-gray-600 font-semibold text-sm inline-flex items-center gap-1.5 active:scale-95 transition-transform">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        )}
        {step < 2 ? (
          <button onClick={() => canNext && setStep(step + 1)} disabled={!canNext}
            className={`flex-1 h-[52px] rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
              canNext ? 'bg-ink text-white shadow-lg shadow-ink/20' : 'bg-gray-100 text-gray-400'
            }`}>
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button onClick={() => canNext && !createTask.isPending && submit()} disabled={!canNext || createTask.isPending}
            className={`flex-1 h-[52px] rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
              canNext ? 'bg-gradient-to-r from-ember-light to-ember text-white shadow-ember hover:brightness-110' : 'bg-gray-100 text-gray-400'
            }`}>
            {createTask.isPending ? 'Posting...' : 'Post task now'} <Check className="w-4 h-4" strokeWidth={3} />
          </button>
        )}
      </div>
    </div>
  )
}
