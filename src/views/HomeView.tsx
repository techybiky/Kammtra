import { useMemo, useState } from 'react'
import { Search, MapPin, Sparkles, ShoppingBag, Package, Home, Wrench, Laptop, GraduationCap, HeartHandshake, PartyPopper, ChevronDown, TrendingUp, Inbox } from 'lucide-react'
import { CATEGORIES } from '@/data/categories'
import type { TaskItem } from '@/types'
import TaskCard from '@/components/TaskCard'
import Logo from '@/components/Logo'
import { FeedSkeleton } from '@/components/Skeletons'

const ICONS: Record<string, typeof Sparkles> = {
  Sparkles, ShoppingBag, Package, Home, Wrench, Laptop, GraduationCap, HeartHandshake, PartyPopper,
}

export default function HomeView({ tasks, loading, onOpenTask }: { tasks: TaskItem[]; loading: boolean; onOpenTask: (t: TaskItem) => void }) {
  const [cat, setCat] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'new' | 'pay'>('new')

  const filtered = useMemo(() => {
    let list = tasks.filter(t => (cat === 'all' || t.category === cat))
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(t => t.title.toLowerCase().includes(q) || t.location.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
    }
    const sorted = [...list]
    if (sort === 'new') sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    if (sort === 'pay') sorted.sort((a, b) => b.budget - a.budget)
    return sorted
  }, [tasks, cat, query, sort])

  const openCount = tasks.filter(t => t.status === 'open').length

  return (
    <div className="pb-28 md:pb-10">
      <div className="bg-gradient-to-br from-ink-800 via-ink-700 to-ink-600 text-white px-5 pt-6 pb-16 rounded-b-[28px] md:rounded-[28px] relative overflow-hidden">
        <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-ember/20 blur-3xl" aria-hidden />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-white/70 text-[13px]">
              <MapPin className="w-3.5 h-3.5 text-ember-light" /> All India <ChevronDown className="w-3.5 h-3.5" />
            </div>
            <div className="mt-1.5">
              <Logo size="sm" tone="light" />
            </div>
          </div>
          <div className="text-[11px] font-bold bg-white/10 border border-white/10 rounded-full px-3 py-1.5 backdrop-blur-sm">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 align-middle animate-pulse" />
            {openCount} live tasks
          </div>
        </div>
        <div className="relative mt-4">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-[18px] h-[18px] pointer-events-none" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Try plumber, pickup, tuition..."
            aria-label="Search tasks"
            className="w-full bg-white text-ink text-sm rounded-2xl pl-10 pr-4 py-3.5 outline-none placeholder:text-gray-400 shadow-lg shadow-black/20 focus:ring-2 focus:ring-ember/50 transition-shadow"
          />
        </div>
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto px-4 no-scrollbar" role="tablist" aria-label="Categories">
        {CATEGORIES.map(c => {
          const Icon = ICONS[c.icon]
          const active = cat === c.id
          return (
            <button key={c.id} onClick={() => setCat(c.id)} role="tab" aria-selected={active}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-medium border transition-all active:scale-95 ${
                active ? 'bg-ink text-white border-ink shadow-md shadow-ink/20' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
              }`}>
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-ember-light' : ''}`} /> {c.label}
            </button>
          )
        })}
      </div>

      <div className="mt-5 px-4 flex items-center justify-between">
        <h2 className="font-bold text-ink inline-flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-ember" /> {filtered.length} tasks
        </h2>
        <div className="flex gap-1 bg-white rounded-full border border-gray-200 p-0.5 shadow-sm">
          {([['new', 'Newest'], ['pay', 'Top pay']] as const).map(([k, label]) => (
            <button key={k} onClick={() => setSort(k)} aria-pressed={sort === k}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${sort === k ? 'bg-ember text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 px-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {loading && <FeedSkeleton count={4} />}
        {!loading && filtered.map((t, i) => (
          <TaskCard key={t.id} task={t} index={i} onClick={() => onOpenTask(t)} />
        ))}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-16 md:col-span-2 xl:col-span-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-white border border-black/[0.05] shadow-sm flex items-center justify-center">
              <Inbox className="w-6 h-6 text-gray-300" />
            </div>
            <div className="mt-4 text-gray-500 text-sm font-medium">No tasks here yet</div>
            <div className="text-gray-400 text-[12px] mt-1">Be the first — post a task and get help today.</div>
          </div>
        )}
      </div>
    </div>
  )
}
