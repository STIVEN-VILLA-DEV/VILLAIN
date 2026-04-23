import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock, AlertTriangle, Check, ArrowLeft } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { AuthLayout } from '@/components/auth/AuthLayout'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) setError('Invalid reset link')
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      await api.post('/auth/reset-password', { token, password })
      setSuccess(true)
      toast.success('Password updated successfully')
      setTimeout(() => navigate('/login'), 3000)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to reset password'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <AuthLayout>
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div className="card p-8 text-center">
            <motion.div
              className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 mb-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
            >
              <Check className="w-8 h-8 text-green-500" />
            </motion.div>
            <h2 className="text-xl font-bold text-white mb-2">Password Updated</h2>
            <p className="text-zinc-400 text-sm mb-6">Your password has been reset successfully.</p>
            <p className="text-zinc-500 text-xs">Redirecting to login...</p>
          </motion.div>
        </motion.div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
      >
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-villain-950 border border-villain-800/60 mb-4 glow-villain">
          <span className="text-2xl">🦹</span>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white">VILLAIN</h1>
        <p className="text-zinc-500 text-sm mt-1 font-mono tracking-wider">HONEYTOKEN DETECTION SYSTEM</p>
      </motion.div>

      <motion.div
        className="card p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25, duration: 0.4 }}
      >
        {!token ? (
          <div className="text-center py-8">
            <AlertTriangle className="w-12 h-12 text-villain-500 mx-auto mb-4" />
            <p className="text-villain-400 mb-4">{error}</p>
            <Link to="/login" className="btn-primary btn-sm inline-flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <p className="text-zinc-400 text-sm mb-6 font-mono text-center">
              Create a new password
            </p>

            <div>
              <label className="input-label">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="input pl-10 pr-10"
                  autoComplete="new-password"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="input-label">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="input pl-10"
                  autoComplete="new-password"
                  required
                  minLength={8}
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
              disabled={loading || !token}
              className="btn-primary w-full mt-2"
              whileTap={{ scale: 0.98 }}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <motion.span
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                  />
                  Updating...
                </span>
              ) : (
                'Update Password'
              )}
            </motion.button>
          </form>
        )}

        <p className="text-center text-xs text-zinc-600 mt-5">
          <Link to="/login" className="text-villain-400 hover:text-villain-300 transition-colors">
            Back to Login
          </Link>
        </p>
      </motion.div>

      <p className="text-center text-zinc-700 text-xs mt-6 font-mono">
        v1.0.0 — Unauthorized access is monitored
      </p>
    </AuthLayout>
  )
}