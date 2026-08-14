import { useMemo, useState } from 'react'
import { MapPin, Briefcase, Search, IndianRupee } from 'lucide-react'
import { motion } from 'framer-motion'
import type { HelperItem } from '@/types'
import { initials } from '@/types'
import Avatar from '@/components/Avatar'
import { HelperCardSkeleton } from '@/components/Skeletons'

export default function HelpersView({ helpers, loading, onOpenHelper }: { helpers: HelperItem[]; loading: boolean; onOpenHelper: (h: HelperItem) => void }) {
  const [query, setQuery] = useState('')
  const [onlyAvailable, setOnlyAvailable] = useState(false)

  const list = useMemo(() => {
    let l = helpers
    if (onlyAvailable) l = l.filter(h => h.available)
    if (query.trim()) {
      const q = query.toLowerCase()
      l = l.filter(h => h.name.toLowerCase().includes(q) || h.skills.join(' ').toLowerCase().includes(q) || h.city.toLowerCase().includes(q))
    }
    return l
  }, [helpers, onlyAvailable, query])

  return (
    <div className="pb-28 md:pb-10 px-4 pt-6">
      <h1 className="text-xl font-bold text-ink">Find a Helper</h1>
      <p className="text-[13px] text-gray-500 mt-0.5">Real people, ready to help with your task</p>

      <div className="mt-4 relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-[18px] h-[18px] pointer-events-none" />
        <input value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search by name, skill or city..."
          aria-label="Search helpers"
          className="w-full bg-white text-sm rounded-2xl pl-10 pr-4 py-3 outline-none border border-gray-200 placeholder:text-gray-400 focus:border-ember focus:ring-2 focus:ring-ember/20 transition-all" />
      </div>

      <div className="mt-4 flex gap-2">
        <button onClick={() => setOnlyAvailable(v => !v)} aria-pressed={onlyAvailable}
          className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold border transition-all active:scale-95 ${
            onlyAvailable ? 'bg-ember text-white border-ember shadow-sm shadow-ember/30' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
          }`}>
          <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle ${onlyAvailable ? 'bg-white' : 'bg-emerald-500'}`} />
          Available now
        </button>
        <span className="ml-auto text-[12px] text-gray-400 self-center">{list.length} helpers</span>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {loading && <div className="flex flex-col gap-3">{Array.from({ length: 3 }).map((_, i) => <HelperCardSkeleton key={i} />)}</div>}
        {!loading && list.map((h, i) => (
          <motion.button key={h.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.05, 0.3) }}
            onClick={() => onOpenHelper(h)}
            className="w-full text-left bg-white rounded-2xl p-4 shadow-card border border-black/[0.04] hover:shadow-lift hover:-translate-y-0.5 active:scale-[0.98] transition-all">
            <div className="flex items-start gap-3">
              <Avatar initials={initials(h.name)} size="md" online={h.available} />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-[15px] text-ink">{h.name}</div>
                <div className="mt-1 flex items-center gap-2 text-[12px] text-gray-500 flex-wrap">
                  <span className="inline-flex items-center gap-1"><Briefcase className="w-3 h-3" /> {h.jobsDone} jobs</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{h.city}</span>
                </div>
                <div className="mt-2 flex gap-1.5 flex-wrap">
                  {h.skills.map(s => (
                    <span key={s} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-ink/[0.05] text-ink">{s}</span>
                  ))}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[15px] font-bold text-ember inline-flex items-center">
                  <IndianRupee className="w-3.5 h-3.5" />{h.ratePerHour}<span className="text-[11px] font-medium text-gray-400">/hr</span>
                </div>
                {h.available && <div className="mt-1 text-[10px] font-semibold text-emerald-600">Available</div>}
              </div>
            </div>
          </motion.button>
        ))}
        {!loading && list.length === 0 && (
          <div className="text-center py-16 md:col-span-2 xl:col-span-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-white border border-black/[0.05] shadow-sm flex items-center justify-center">
              <Search className="w-6 h-6 text-gray-300" />
            </div>
            <div className="mt-4 text-gray-500 text-sm font-medium">No helpers match</div>
            <div className="text-gray-400 text-[12px] mt-1">New helpers join every day — try a different search.</div>
          </div>
        )}
      </div>
    </div>
  )
}
