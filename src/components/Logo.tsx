import { ClipboardCheck } from 'lucide-react'

const SIZES = {
  sm: { box: 'w-8 h-8 rounded-[10px]', icon: 'w-[18px] h-[18px]', text: 'text-[15px]' },
  md: { box: 'w-9 h-9 rounded-xl', icon: 'w-5 h-5', text: 'text-lg' },
  lg: { box: 'w-12 h-12 rounded-2xl', icon: 'w-6 h-6', text: 'text-2xl' },
} as const

/**
 * Kammtra brand lockup — ember-gradient mark + wordmark.
 * `tone="light"` renders the wordmark in white for dark surfaces.
 */
export default function Logo({
  size = 'md',
  tone = 'dark',
  withWordmark = true,
  className = '',
}: {
  size?: keyof typeof SIZES
  tone?: 'dark' | 'light'
  withWordmark?: boolean
  className?: string
}) {
  const s = SIZES[size]
  return (
    <span className={`inline-flex items-center gap-2 group ${className}`}>
      <span
        className={`${s.box} bg-gradient-to-br from-ember-light to-ember flex items-center justify-center shadow-lg shadow-ember/30 group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300`}
      >
        <ClipboardCheck className={`${s.icon} text-white`} strokeWidth={2.4} />
      </span>
      {withWordmark && (
        <span className={`${s.text} font-black tracking-tight ${tone === 'light' ? 'text-white' : 'text-ink'}`}>
          Kammtra
        </span>
      )}
    </span>
  )
}
