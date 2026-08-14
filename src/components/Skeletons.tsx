import { motion } from 'framer-motion'

function Pulse({ className }: { className: string }) {
  return (
    <motion.div
      animate={{ opacity: [0.45, 1, 0.45] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      className={`rounded-lg bg-gray-200/80 ${className}`}
    />
  )
}

export function TaskCardSkeleton() {
  return (
    <div className="w-full bg-white rounded-2xl p-4 shadow-sm border border-black/[0.04]">
      <div className="flex items-start justify-between gap-3">
        <Pulse className="h-4 w-3/4" />
        <Pulse className="h-6 w-14" />
      </div>
      <Pulse className="mt-3 h-5 w-24 rounded-full" />
      <Pulse className="mt-3 h-3 w-1/2" />
      <div className="mt-3 pt-3 border-t border-dashed border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Pulse className="w-9 h-9 rounded-full" />
          <div>
            <Pulse className="h-3 w-20" />
            <Pulse className="mt-1.5 h-2.5 w-12" />
          </div>
        </div>
        <Pulse className="h-3 w-14" />
      </div>
    </div>
  )
}

export function HelperCardSkeleton() {
  return (
    <div className="w-full bg-white rounded-2xl p-4 shadow-sm border border-black/[0.04]">
      <div className="flex items-start gap-3">
        <Pulse className="w-11 h-11 rounded-full" />
        <div className="flex-1">
          <Pulse className="h-4 w-1/3" />
          <Pulse className="mt-2 h-3 w-1/2" />
          <div className="mt-2.5 flex gap-1.5">
            <Pulse className="h-5 w-16 rounded-full" />
            <Pulse className="h-5 w-14 rounded-full" />
          </div>
        </div>
        <Pulse className="h-5 w-12" />
      </div>
    </div>
  )
}

export function ChatSkeleton() {
  return (
    <div className="w-full bg-white rounded-2xl p-3.5 shadow-sm border border-black/[0.04] flex items-center gap-3">
      <Pulse className="w-11 h-11 rounded-full" />
      <div className="flex-1">
        <Pulse className="h-4 w-1/3" />
        <Pulse className="mt-2 h-3 w-2/3" />
      </div>
    </div>
  )
}

export function FeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => <TaskCardSkeleton key={i} />)}
    </div>
  )
}
