import { useState } from 'react'
import { ArrowLeft, Send, ShieldCheck, MessageCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { trpc } from '@/providers/trpc'
import type { Conversation } from '@/types'
import { initials, timeAgo } from '@/types'
import Avatar from '@/components/Avatar'
import { ChatSkeleton } from '@/components/Skeletons'

export default function MessagesView({ requireAuth }: { requireAuth: (fn: () => void) => void }) {
  const [open, setOpen] = useState<Conversation | null>(null)
  const [draft, setDraft] = useState('')

  const convosQuery = trpc.kaam.chat.conversations.useQuery(undefined, { refetchInterval: 8000 })
  const threadQuery = trpc.kaam.chat.thread.useQuery(
    { otherId: open?.otherId ?? 0, taskId: open?.taskId ?? null },
    { enabled: !!open, refetchInterval: 4000 },
  )
  const sendMsg = trpc.kaam.chat.send.useMutation()
  const utils = trpc.useUtils()

  const send = () => {
    if (!draft.trim() || !open) return
    requireAuth(() => {
      sendMsg.mutate(
        { otherId: open.otherId, taskId: open.taskId, body: draft.trim() },
        {
          onSuccess: () => {
            setDraft('')
            utils.kaam.chat.thread.invalidate()
            utils.kaam.chat.conversations.invalidate()
          },
        },
      )
    })
  }

  if (open) {
    const thread = threadQuery.data ?? []
    return (
      <div className="flex flex-col h-full pb-0">
        <div className="bg-white/95 backdrop-blur border-b border-gray-100 px-4 pt-5 pb-3 flex items-center gap-3 sticky top-0 z-10">
          <button onClick={() => setOpen(null)} aria-label="Back to chats" className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center active:scale-95 transition-all">
            <ArrowLeft className="w-[18px] h-[18px] text-gray-600" />
          </button>
          <Avatar initials={initials(open.otherName)} size="sm" />
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-[14px] text-ink">{open.otherName}</div>
            {open.taskTitle && <div className="text-[11px] text-gray-400 truncate">Re: {open.taskTitle}</div>}
          </div>
        </div>

        <div className="flex-1 px-4 py-4 flex flex-col gap-2.5">
          <div className="mx-auto mb-2 inline-flex items-center gap-1.5 text-[11px] text-gray-400 bg-white border border-gray-100 rounded-full px-3 py-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Agree on price and details here before starting
          </div>
          {thread.map((m, i) => {
            const mine = m.senderId !== open.otherId
            return (
              <motion.div key={m.id ?? i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed shadow-sm ${
                  mine
                    ? 'self-end bg-ink text-white rounded-br-md'
                    : 'self-start bg-white text-ink border border-gray-100 rounded-bl-md'
                }`}>
                {m.body}
                <div className={`text-[10px] mt-1 ${mine ? 'text-white/50' : 'text-gray-400'}`}>{timeAgo(m.createdAt)}</div>
              </motion.div>
            )
          })}
          {threadQuery.isLoading && <div className="flex flex-col gap-2.5"><ChatSkeleton /><ChatSkeleton /></div>}
        </div>

        <div className="px-4 pb-24 pt-2">
          <div className="flex gap-2 items-center bg-white rounded-2xl border border-gray-200 p-1.5 pl-4 shadow-card focus-within:border-ember focus-within:ring-2 focus-within:ring-ember/20 transition-all">
            <input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Type a message..." aria-label="Message" className="flex-1 text-sm outline-none bg-transparent" />
            <button onClick={send} disabled={sendMsg.isPending || !draft.trim()} aria-label="Send message"
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-ember-light to-ember shadow-md shadow-ember/30 flex items-center justify-center active:scale-95 hover:brightness-110 disabled:opacity-40 disabled:shadow-none transition-all">
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  const convos = convosQuery.data ?? []
  return (
    <div className="pb-28 md:pb-10 px-4 pt-6 md:max-w-3xl md:mx-auto">
      <h1 className="text-xl font-bold text-ink">Chats</h1>
      <p className="text-[13px] text-gray-500 mt-0.5">Talk directly, agree on details, get it done</p>
      <div className="mt-4 flex flex-col gap-2.5">
        {convos.map((c, i) => (
          <motion.button key={c.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            onClick={() => setOpen(c)}
            className="w-full text-left bg-white rounded-2xl p-3.5 shadow-card border border-black/[0.04] flex items-center gap-3 hover:shadow-lift hover:-translate-y-0.5 active:scale-[0.98] transition-all">
            <Avatar initials={initials(c.otherName)} size="md" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[14px] text-ink">{c.otherName}</span>
                <span className="text-[11px] text-gray-400">{timeAgo(c.lastAt)}</span>
              </div>
              {c.taskTitle && <div className="text-[11px] text-ember font-medium truncate mt-0.5">Re: {c.taskTitle}</div>}
              <div className="text-[12px] text-gray-500 truncate mt-0.5">{c.lastMessage}</div>
            </div>
            {(c.unread ?? 0) > 0 && (
              <span className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-ember text-white text-[10px] font-bold flex items-center justify-center shadow-sm shadow-ember/30">
                {c.unread}
              </span>
            )}
          </motion.button>
        ))}
        {convosQuery.isLoading && <div className="flex flex-col gap-2.5">{Array.from({ length: 3 }).map((_, i) => <ChatSkeleton key={i} />)}</div>}
        {!convosQuery.isLoading && convos.length === 0 && (
          <div className="text-center py-16">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-white border border-black/[0.05] shadow-sm flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-gray-300" />
            </div>
            <div className="mt-4 text-gray-500 text-sm font-medium">No conversations yet</div>
            <div className="text-gray-400 text-[12px] mt-1">Offer to help on a task and a chat opens automatically.</div>
          </div>
        )}
      </div>
    </div>
  )
}
