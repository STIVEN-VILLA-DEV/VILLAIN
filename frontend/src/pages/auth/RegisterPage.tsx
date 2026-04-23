import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { RegisterForm } from '@/components/auth/RegisterForm'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuthStore()

  const [form, setForm] = useState({ email: '', username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form.email, form.username, form.password)
      toast.success('Account created — please log in')
      navigate('/login')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Registration failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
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
        <p className="text-zinc-500 text-sm mt-1 font-mono tracking-wider">REQUEST ACCESS</p>
      </motion.div>

      <motion.div
        className="card p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25, duration: 0.4 }}
      >
        <RegisterForm
          email={form.email}
          username={form.username}
          password={form.password}
          showPassword={showPassword}
          loading={loading}
          error={error}
          onEmailChange={(v) => setForm(f => ({ ...f, email: v }))}
          onUsernameChange={(v) => setForm(f => ({ ...f, username: v }))}
          onPasswordChange={(v) => setForm(f => ({ ...f, password: v }))}
          onTogglePassword={() => setShowPassword(!showPassword)}
          onSubmit={handleSubmit}
        />

        <p className="text-center text-xs text-zinc-600 mt-5">
          Already have access?{' '}
          <Link to="/login" className="text-villain-400 hover:text-villain-300 transition-colors">
            Sign in
          </Link>
        </p>
      </motion.div>

      <p className="text-center text-zinc-700 text-xs mt-6 font-mono">
        v1.0.0 — Unauthorized access is monitored
      </p>
    </AuthLayout>
  )
}