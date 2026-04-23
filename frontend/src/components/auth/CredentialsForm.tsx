import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock, Mail, AlertTriangle } from 'lucide-react'

interface CredentialsFormProps {
  email: string
  password: string
  loading: boolean
  error: string
  showPassword: boolean
  onEmailChange: (v: string) => void
  onPasswordChange: (v: string) => void
  onTogglePassword: () => void
  onSubmit: (e: React.FormEvent) => void
}

export function CredentialsForm({
  email,
  password,
  loading,
  error,
  showPassword,
  onEmailChange,
  onPasswordChange,
  onTogglePassword,
  onSubmit,
}: CredentialsFormProps) {
  return (
    <motion.form
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.2 }}
      onSubmit={onSubmit}
      className="space-y-4"
      noValidate
    >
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

      <div>
        <label className="input-label">Password</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder="••••••••••••"
            className="input pl-10 pr-10"
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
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
        disabled={loading}
        className="btn-primary w-full mt-2"
        whileTap={{ scale: 0.98 }}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <motion.span
              className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
            />
            Authenticating...
          </span>
        ) : (
          'Access System'
        )}
      </motion.button>
    </motion.form>
  )
}