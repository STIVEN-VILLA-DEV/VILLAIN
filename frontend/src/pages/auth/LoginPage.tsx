import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { CredentialsForm } from '@/components/auth/CredentialsForm'
import { MfaForm } from '@/components/auth/MfaForm'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, loginWithMfa } = useAuthStore()

  const [step, setStep] = useState<'credentials' | 'mfa'>('credentials')
  const [pendingUser, setPendingUser] = useState<{ id: string; email: string; username: string } | null>(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [mfaToken, setMfaToken] = useState('')
  const [mfaLoading, setMfaLoading] = useState(false)
  const [mfaError, setMfaError] = useState('')

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await login(email, password)

      if (result.mfaRequired && result.user) {
        setPendingUser(result.user)
        setStep('mfa')
      } else {
        toast.success('Access granted')
        navigate('/dashboard')
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Invalid credentials'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMfaError('')

    if (mfaToken.length < 6) {
      setMfaError('Enter a 6-digit code')
      return
    }

    setMfaLoading(true)

    try {
      if (!pendingUser) throw new Error('Session expired')

      await loginWithMfa(pendingUser.id, mfaToken)
      toast.success('Access granted')
      navigate('/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Invalid code'
      setMfaError(msg)
      setMfaToken('')
    } finally {
      setMfaLoading(false)
    }
  }

  const handleBack = () => {
    setStep('credentials')
    setPendingUser(null)
    setMfaToken('')
    setMfaError('')
    setEmail('')
    setPassword('')
  }

  return (
    <AuthLayout>
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
      >
       
        <h1 className="font-display text-3xl font-bold tracking-tight text-white">VILLAIN</h1>
        <p className="text-zinc-500 text-sm mt-1 font-mono tracking-wider">HONEYTOKEN DETECTION SYSTEM</p>
      </motion.div>

      <motion.div
        className="card p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25, duration: 0.4 }}
      >
        <AnimatePresence mode="wait">
          {step === 'credentials' ? (
            <CredentialsForm
              key="credentials"
              email={email}
              password={password}
              loading={loading}
              error={error}
              showPassword={showPassword}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
              onSubmit={handleCredentialsSubmit}
            />
          ) : (
            <MfaForm
              key="mfa"
              user={pendingUser}
              token={mfaToken}
              loading={mfaLoading}
              error={mfaError}
              onTokenChange={setMfaToken}
              onSubmit={handleMfaSubmit}
              onBack={handleBack}
            />
          )}
        </AnimatePresence>

        <p className="text-center text-xs text-zinc-600 mt-5 space-y-1">
          No account?{' '}
          <Link to="/register" className="text-villain-400 hover:text-villain-300 transition-colors block">
            Request access
          </Link>
          <Link to="/forgot-password" className="text-zinc-600 hover:text-zinc-400 transition-colors">
            Forgot password?
          </Link>
        </p>
      </motion.div>
    </AuthLayout>
  )
}