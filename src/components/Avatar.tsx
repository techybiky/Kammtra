const PALETTE = [
  'bg-orange-100 text-orange-700',
  'bg-emerald-100 text-emerald-700',
  'bg-sky-100 text-sky-700',
  'bg-violet-100 text-violet-700',
  'bg-rose-100 text-rose-700',
  'bg-amber-100 text-amber-700',
]

export default function Avatar({ initials, size = 'md', online }: { initials: string; size?: 'sm' | 'md' | 'lg'; online?: boolean }) {
  const hash = initials.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const color = PALETTE[hash % PALETTE.length]
  const sz = size === 'sm' ? 'w-9 h-9 text-xs' : size === 'lg' ? 'w-16 h-16 text-xl' : 'w-11 h-11 text-sm'
  return (
    <div className="relative shrink-0">
      <div className={`${sz} ${color} rounded-full flex items-center justify-center font-bold`}>{initials}</div>
      {online !== undefined && (
        <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${online ? 'bg-emerald-500' : 'bg-gray-300'}`} />
      )}
    </div>
  )
}
