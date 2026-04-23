import { motion } from 'framer-motion'
import { Mail, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'

interface ForgotPasswordFormProps {
  email: string
  loading: boolean
  error: string
  onEmailChange: (v: string) => void
  onSubmit: (e: React.FormEvent) => void
}

export function ForgotPasswordForm({
  email,
  loading,
  error,
  onEmailChange,
  onSubmit,
}: ForgotPasswordFormProps) {
  return (
    <>
      <p className="text-zinc-400 text-sm mb-6 font-mono text-center">
        Enter your email to receive a reset link
      </p>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div>
          <label className="input-label">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="operator@villain.io"
              className="input pl-10"
              autoComplete="email"
              required
            />
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex items-center gap-2 bg-villain-950/60 border border-villain-800/60 rounded-lg px-3 py-2.5 text-villain-400 text-sm"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </motion.div>
        )}

        <motion.button
          type="submit"
          disabled={loading}
          className="btn-primary w-full mt-2"
          whileTap={{ scale: 0.98 }}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <motion.span
                className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
              />
              Sending...
            </span>
          ) : (
            'Send Reset Link'
          )}
        </motion.button>
      </form>

      <p className="text-center text-xs text-zinc-600 mt-5">
        <Link to="/login" className="text-villain-400 hover:text-villain-300 transition-colors">
          Back to Login
        </Link>
      </p>
    </>
  )
}