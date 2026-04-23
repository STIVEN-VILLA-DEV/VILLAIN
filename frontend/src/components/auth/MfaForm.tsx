import { motion } from 'framer-motion'
import { Shield, Smartphone, KeyRound, AlertTriangle } from 'lucide-react'

interface MfaFormProps {
  user: { email: string } | null
  token: string
  loading: boolean
  error: string
  onTokenChange: (v: string) => void
  onSubmit: (e: React.FormEvent) => void
  onBack: () => void
}

export function MfaForm({ user, token, loading, error, onTokenChange, onSubmit, onBack }: MfaFormProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6)
    onTokenChange(value)
  }

  return (
    <motion.form
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
      onSubmit={onSubmit}
      className="space-y-4"
      noValidate
    >
      <div className="text-center mb-6">
        <motion.div
          className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-villain-950 border border-villain-800/60 mb-3"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: 'spring' }}
        >
          <Shield className="w-5 h-5 text-villain-500" />
        </motion.div>
        <p className="text-zinc-400 text-sm font-mono">Two-factor authentication required</p>
        <p className="text-zinc-600 text-xs mt-1">{user?.email}</p>
      </div>

      <div>
        <label className="input-label flex items-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5" />
          Verification Code
        </label>
        <div className="relative">
          <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="one-time-code"
            value={token}
            onChange={handleChange}
            placeholder="000000"
            className="input pl-10 text-center text-xl tracking-[0.5em] font-mono"
            maxLength={6}
            required
            autoFocus
          />
        </div>
        <p className="text-xs text-zinc-600 mt-2">Open your authenticator app and enter the 6-digit code</p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="flex items-center gap-2 bg-villain-950/60 border border-villain-800/60 rounded-lg px-3 py-2.5 text-villain-400 text-sm"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {error}
        </motion.div>
      )}

      <motion.button
        type="submit"
        disabled={loading || token.length < 6}
        className="btn-primary w-full"
        whileTap={{ scale: 0.98 }}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <motion.span
              className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
            />
            Verifying...
          </span>
        ) : (
          'Verify & Access'
        )}
      </motion.button>

      <button
        type="button"
        onClick={onBack}
        className="w-full text-center text-xs text-zinc-600 hover:text-zinc-400 transition-colors py-1"
      >
        Use different account
      </button>
    </motion.form>
  )
}