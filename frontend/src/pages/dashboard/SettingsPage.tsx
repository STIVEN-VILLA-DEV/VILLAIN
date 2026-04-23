import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Settings, Bell, Shield, User, Save, Smartphone,  AlertTriangle, ChevronRight } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import { PasswordModal } from '@/components/settings/PasswordModal'
import { MfaDisabled } from '@/components/settings/MfaDisabled'
import { MfaEnabled } from '@/components/settings/MfaEnabled'
import { MfaSetup } from '@/components/settings/MfaSetup'

function BentoCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card p-6 relative overflow-hidden group ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-villain-950/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="relative z-10">{children}</div>
    </motion.div>
  )
}

function BentoHeader({ icon: Icon, title, subtitle }: { icon: React.ElementType; title: string; subtitle: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="w-10 h-10 rounded-xl bg-villain-950/60 border border-villain-800/40 flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-villain-400" />
      </div>
      <div>
        <h2 className="font-semibold text-white text-base">{title}</h2>
        <p className="text-xs text-zinc-500">{subtitle}</p>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const { user, fetchMfaStatus, generateMfaSecret, verifyAndEnableMfa, disableMfa, updateProfile } = useAuthStore()

  const [mfaStatus, setMfaStatus] = useState<boolean | null>(null)
  const [mfaLoading, setMfaLoading] = useState(true)
  const [setupStep, setSetupStep] = useState<'none' | 'generating' | 'verifying'>('none')
  const [secret, setSecret] = useState<{ secret: string; otpauthUrl: string } | null>(null)
  const [verifyToken, setVerifyToken] = useState('')
  const [verifyLoading, setVerifyLoading] = useState(false)
  const [disableLoading, setDisableLoading] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [editUsername, setEditUsername] = useState('')
  const [isEditingUsername, setIsEditingUsername] = useState(false)
  const [passwordModalOpen, setPasswordModalOpen] = useState(false)

  useEffect(() => { loadMfaStatus() }, [])
  useEffect(() => { if (user?.username) setEditUsername(user.username) }, [user?.username])

  const loadMfaStatus = async () => {
    try {
      const status = await fetchMfaStatus()
      setMfaStatus(status.enabled)
    } catch {
      setMfaStatus(false)
    } finally {
      setMfaLoading(false)
    }
  }

  const handleGenerateSecret = async () => {
    try {
      setSetupStep('generating')
      const data = await generateMfaSecret()
      setSecret(data)
      setSetupStep('verifying')
    } catch {
      toast.error('Failed to generate secret')
      setSetupStep('none')
    }
  }

  const handleVerifyAndEnable = async () => {
    if (verifyToken.length < 6) { toast.error('Enter a 6-digit code'); return }
    setVerifyLoading(true)
    try {
      await verifyAndEnableMfa(verifyToken)
      toast.success('MFA enabled successfully')
      setMfaStatus(true); setSetupStep('none'); setSecret(null); setVerifyToken('')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Invalid code'
      toast.error(msg); setVerifyToken('')
    } finally {
      setVerifyLoading(false)
    }
  }

  const handleCancelSetup = () => { setSetupStep('none'); setSecret(null); setVerifyToken('') }
  const handleDisableMfa = async () => {
    if (!confirm('Are you sure you want to disable MFA?')) return
    setDisableLoading(true)
    try { await disableMfa(); toast.success('MFA disabled'); setMfaStatus(false) }
    catch { toast.error('Failed to disable MFA') }
    finally { setDisableLoading(false) }
  }

  const handleUsernameSave = async () => {
    if (!editUsername.trim() || editUsername === user?.username) { setIsEditingUsername(false); return }
    if (editUsername.length < 3) { toast.error('Username must be at least 3 characters'); return }
    setProfileLoading(true)
    try { await updateProfile({ username: editUsername.trim() }); toast.success('Username updated'); setIsEditingUsername(false) }
    catch (err: unknown) { toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to update') }
    finally { setProfileLoading(false) }
  }

  const handlePasswordChange = async (currentPassword: string, newPassword: string) => {
    await updateProfile({ currentPassword, newPassword })
    toast.success('Password updated. Please log in again.')
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Settings className="w-4 h-4 text-villain-500" />
          <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Configuration</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-white">Settings</h1>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Profile - Full width on large screens */}
        <BentoCard className="md:col-span-2 lg:col-span-2">
          <BentoHeader icon={User} title="Profile" subtitle="Manage your account information" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-zinc-500 uppercase tracking-wider font-mono mb-2 block">Username</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editUsername}
                  onChange={e => { setEditUsername(e.target.value); setIsEditingUsername(true) }}
                  className="input flex-1 bg-surface-300/50"
                  placeholder="Enter username"
                />
                {isEditingUsername && (
                  <button onClick={handleUsernameSave} disabled={profileLoading || editUsername === user?.username} className="btn-primary btn-sm whitespace-nowrap">
                    {profileLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Save</>}
                  </button>
                )}
              </div>
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase tracking-wider font-mono mb-2 block">Email</label>
              <input type="email" value={user?.email} className="input bg-surface-300/50" readOnly />
              <p className="text-xs text-zinc-600 mt-1.5">Email cannot be changed for security reasons</p>
            </div>
          </div>
        </BentoCard>

        {/* MFA Status - Quick view */}
        <BentoCard className="lg:row-span-1">
          <BentoHeader icon={Shield} title="Security Status" subtitle="Two-factor authentication" />
          <div className="space-y-4">
            {mfaLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-8 h-8 border-2 border-villain-600/30 border-t-villain-500 rounded-full animate-spin" />
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-300/30 border border-surface-500/30">
                <div className={`w-3 h-3 rounded-full ${mfaStatus ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                <div>
                  <p className="text-sm font-medium text-white">{mfaStatus ? '2FA Enabled' : '2FA Disabled'}</p>
                  <p className="text-xs text-zinc-500">{mfaStatus ? 'Your account is protected' : 'Enable for extra security'}</p>
                </div>
              </div>
            )}
            <button onClick={() => setPasswordModalOpen(true)} className="w-full btn-ghost justify-start">
              <Shield className="w-4 h-4" /> Change Password <ChevronRight className="w-4 h-4 ml-auto" />
            </button>
          </div>
        </BentoCard>

        <BentoCard className="md:col-span-2">
          <BentoHeader icon={Smartphone} title="Two-Factor Authentication" subtitle="Add an extra layer of security" />
          <AnimatePresence mode="wait">
            {mfaLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-8 h-8 border-2 border-villain-600/30 border-t-villain-500 rounded-full animate-spin" />
              </div>
            ) : mfaStatus ? (
              <MfaEnabled onDisable={handleDisableMfa} disableLoading={disableLoading} />
            ) : setupStep === 'none' ? (
              <MfaDisabled onEnable={handleGenerateSecret} />
            ) : secret && setupStep === 'verifying' ? (
              <MfaSetup secret={secret} token={verifyToken} loading={verifyLoading} onTokenChange={setVerifyToken} onVerify={handleVerifyAndEnable} onCancel={handleCancelSetup} />
            ) : (
              <div className="flex items-center justify-center py-8">
                <div className="w-8 h-8 border-2 border-villain-600/30 border-t-villain-500 rounded-full animate-spin" />
              </div>
            )}
          </AnimatePresence>
        </BentoCard>

        {/* Notifications */}
        <BentoCard className="md:col-span-1">
          <div className="flex items-start justify-between mb-4">
            <BentoHeader icon={Bell} title="Notifications" subtitle="Webhook endpoints" />
            <span className="text-xs font-mono bg-villain-950/60 text-villain-400 px-2 py-0.5 rounded border border-villain-800/40">soon</span>
          </div>
          <div className="space-y-3 opacity-50 pointer-events-none select-none">
            <div>
              <label className="text-xs text-zinc-500 uppercase tracking-wider font-mono mb-1.5 block">Discord Webhook</label>
              <input type="url" value="" disabled placeholder="https://discord.com/..." className="input text-sm cursor-not-allowed" />
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase tracking-wider font-mono mb-1.5 block">Slack Webhook</label>
              <input type="url" value="" disabled placeholder="https://hooks.slack.com/..." className="input text-sm cursor-not-allowed" />
            </div>
            <button disabled className="btn-primary btn-sm w-full opacity-50 cursor-not-allowed">
              <Save className="w-3.5 h-3.5" /> Save Webhooks
            </button>
          </div>
        </BentoCard>
      </div>

      <AnimatePresence>
        {passwordModalOpen && (
          <PasswordModal isOpen={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} onSubmit={handlePasswordChange} />
        )}
      </AnimatePresence>
    </div>
  )
}