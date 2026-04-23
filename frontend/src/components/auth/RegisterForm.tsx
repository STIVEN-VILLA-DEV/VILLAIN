import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock, Mail, User, AlertTriangle, CheckCircle2 } from 'lucide-react'

interface RegisterFormProps {
  email: string
  username: string
  password: string
  showPassword: boolean
  loading: boolean
  error: string
  onEmailChange: (v: string) => void
  onUsernameChange: (v: string) => void
  onPasswordChange: (v: string) => void
  onTogglePassword: () => void
  onSubmit: (e: React.FormEvent) => void
}

const passwordRules = [
  { label: '8+ characters', test: (p: string) => p.length >= 8 },
  { label: 'Uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'Number', test: (p: string) => /\d/.test(p) },
  { label: 'Special character (@$!%*?&)', test: (p: string) => /[@$!%*?&]/.test(p) },
]

export function RegisterForm({
  email,
  username,
  password,
  showPassword,
  loading,
  error,
  onEmailChange,
  onUsernameChange,
  onPasswordChange,
  onTogglePassword,
  onSubmit,
}: RegisterFormProps) {
  return (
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
            required
          />
        </div>
      </div>

      <div>
        <label className="input-label">Username</label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={username}
            onChange={(e) => onUsernameChange(e.target.value)}
            placeholder="operator_01"
            className="input pl-10"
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
        {password && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-2 space-y-1"
          >
            {passwordRules.map(rule => {
              const ok = rule.test(password)
              return (
                <div
                  key={rule.label}
                  className={`flex items-center gap-1.5 text-xs transition-colors ${ok ? 'text-emerald-400' : 'text-zinc-600'}`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {rule.label}
                </div>
              )
            })}
          </motion.div>
        )}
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
            Creating account...
          </span>
        ) : (
          'Create Account'
        )}
      </motion.button>
    </form>
  )
}