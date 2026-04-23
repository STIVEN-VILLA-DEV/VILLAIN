import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Check, ArrowLeft } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setSuccess(true)
      toast.success('If that email exists, a reset link has been sent')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to send reset email'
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
            <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
            <p className="text-zinc-400 text-sm mb-6">
              If an account exists with this email, you will receive a password reset link.
            </p>
            <Link to="/login" className="btn-primary btn-sm inline-flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </Link>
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
        <ForgotPasswordForm
          email={email}
          loading={loading}
          error={error}
          onEmailChange={setEmail}
          onSubmit={handleSubmit}
        />
      </motion.div>

      <p className="text-center text-zinc-700 text-xs mt-6 font-mono">
        v1.0.0 — Unauthorized access is monitored
      </p>
    </AuthLayout>
  )
}