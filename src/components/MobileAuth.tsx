import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Phone, ShieldCheck, User } from 'lucide-react'
import { trpc } from '@/providers/trpc'

/**
 * Mobile-number onboarding: phone → (name if new) → signed in.
 * Used on the Login and Signup pages.
 *
 * NOTE: OTP verification is temporarily skipped — the SMS provider isn't
 * wired in yet. The server still exposes auth.requestOtp / auth.verifyOtp;
 * restore the OTP step here once integration lands.
 */
export default function MobileAuth({ onSuccess }: { onSuccess?: () => void }) {
  const navigate = useNavigate()
  const utils = trpc.useUtils()

  const [step, setStep] = useState<'phone' | 'name'>('phone')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const mobileSignIn = trpc.auth.mobileSignIn.useMutation()

  const phoneValid = /^[6-9]\d{9}$/.test(phone)
  const nameValid = name.trim().length >= 2

  const finish = async () => {
    await utils.invalidate()
    onSuccess ? onSuccess() : navigate('/app')
  }

  const submit = (withName: boolean) => {
    setError('')
    mobileSignIn.mutate(
      { phone, name: withName ? name.trim() : undefined },
      {
        onSuccess: finish,
        onError: e => {
          if (e.message === 'NAME_REQUIRED') {
            setStep('name')
            setError('Almost there — tell us your name to finish.')
          } else {
            setError(e.message)
          }
        },
      },
    )
  }

  return (
    <div>
      <AnimatePresence mode="wait">
        {step === 'phone' ? (
          <motion.div key="phone" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
            <label htmlFor="mobile" className="text-[12px] font-bold text-white/60 uppercase tracking-wide">Mobile number</label>
            <div className="mt-2 flex items-center gap-2 bg-white rounded-2xl p-1.5 pl-1 shadow-xl shadow-black/15 focus-within:ring-2 focus-within:ring-ember/60 transition-shadow">
              <span className="shrink-0 h-11 px-3.5 rounded-xl bg-cream text-ink text-[15px] font-bold inline-flex items-center gap-1.5 border border-black/[0.05]">
                <Phone className="w-4 h-4 text-ember" /> +91
              </span>
              <input
                id="mobile"
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                onKeyDown={e => e.key === 'Enter' && phoneValid && !mobileSignIn.isPending && submit(false)}
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="98765 43210"
                className="flex-1 min-w-0 h-11 bg-transparent text-ink text-[15px] font-semibold tracking-wide outline-none placeholder:text-gray-400 placeholder:font-normal"
              />
            </div>
            <p className="mt-2 text-[11px] text-white/45">No password needed — your number is your account.</p>

            {error && <div className="mt-3 text-[12px] text-red-200 bg-red-500/15 border border-red-400/20 rounded-xl px-3 py-2">{error}</div>}

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => submit(false)}
              disabled={!phoneValid || mobileSignIn.isPending}
              className={`mt-4 w-full h-[54px] rounded-2xl font-bold text-[15px] inline-flex items-center justify-center gap-2 transition-all ${
                phoneValid ? 'bg-gradient-to-r from-ember-light to-ember text-white shadow-ember hover:brightness-110' : 'bg-white/10 text-white/40'
              }`}
            >
              {mobileSignIn.isPending ? 'Signing in...' : 'Continue'} <ArrowRight className="w-[18px] h-[18px]" />
            </motion.button>
          </motion.div>
        ) : (
          <motion.div key="name" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
            <button onClick={() => { setStep('phone'); setError('') }} className="inline-flex items-center gap-1 text-[12px] font-semibold text-white/60 hover:text-white transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> Change number
            </button>
            <div className="mt-2 text-[13px] text-white/70">
              New number — let's create your account for <span className="font-bold text-white">+91 {phone}</span>
            </div>

            <div className="mt-4">
              <label htmlFor="name" className="text-[12px] font-bold text-white/60 uppercase tracking-wide">Your name</label>
              <div className="mt-2 flex items-center gap-2 bg-white rounded-2xl px-3.5 shadow-xl shadow-black/15 focus-within:ring-2 focus-within:ring-ember/60 transition-shadow">
                <User className="w-4 h-4 text-ember shrink-0" />
                <input
                  id="name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && nameValid && !mobileSignIn.isPending && submit(true)}
                  autoComplete="name"
                  placeholder="e.g. Priya Sharma"
                  maxLength={60}
                  className="flex-1 min-w-0 h-12 bg-transparent text-ink text-[15px] font-semibold outline-none placeholder:text-gray-400 placeholder:font-normal"
                />
              </div>
            </div>

            {error && <div className="mt-3 text-[12px] text-red-200 bg-red-500/15 border border-red-400/20 rounded-xl px-3 py-2">{error}</div>}

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => submit(true)}
              disabled={!nameValid || mobileSignIn.isPending}
              className={`mt-4 w-full h-[54px] rounded-2xl font-bold text-[15px] inline-flex items-center justify-center gap-2 transition-all ${
                nameValid ? 'bg-gradient-to-r from-ember-light to-ember text-white shadow-ember hover:brightness-110' : 'bg-white/10 text-white/40'
              }`}
            >
              {mobileSignIn.isPending ? 'Creating account...' : 'Create my account'} <Check className="w-[18px] h-[18px]" strokeWidth={3} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-white/45">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
        Verified numbers keep posters and helpers accountable
      </p>
    </div>
  )
}
