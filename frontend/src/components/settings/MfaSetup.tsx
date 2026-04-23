import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Check } from 'lucide-react'

interface MfaSetupProps {
  secret: { secret: string; otpauthUrl: string }
  token: string
  loading: boolean
  onTokenChange: (v: string) => void
  onVerify: () => void
  onCancel: () => void
}

export function MfaSetup({ secret, token, loading, onTokenChange, onVerify, onCancel }: MfaSetupProps) {
  const [qrUrl, setQrUrl] = useState<string>('')

  useEffect(() => {
    const encoded = encodeURIComponent(secret.otpauthUrl)
    setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encoded}&bgcolor=ffffff&color=000000`)
  }, [secret.otpauthUrl])

  const handleTokenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6)
    onTokenChange(value)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="text-xs text-zinc-400">
        <p className="text-white font-medium mb-2">Scan QR Code with your authenticator app</p>
        <p className="text-zinc-500 mb-3">Google Authenticator, Authy, 1Password, etc.</p>
      </div>

      <div className="flex justify-center p-4 bg-white rounded-lg">
        {qrUrl ? (
          <img src={qrUrl} alt="QR Code" className="w-44 h-44" />
        ) : (
          <div className="w-44 h-44 bg-zinc-200 animate-pulse rounded" />
        )}
      </div>

      <div className="text-center">
        <p className="text-xs text-zinc-500 mb-1">Can't scan? Enter this code manually:</p>
        <code className="text-xs font-mono text-villain-400 bg-villain-950/50 px-2 py-1 rounded">
          {secret.secret}
        </code>
      </div>

      <div className="border-t border-surface-400/30 pt-4">
        <label className="input-label text-xs mb-2">Enter 6-digit code to verify</label>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={token}
          onChange={handleTokenChange}
          placeholder="000000"
          className="input text-center tracking-[0.5em] font-mono"
          maxLength={6}
          autoFocus
        />
      </div>

      <div className="flex gap-2">
        <button onClick={onCancel} className="btn-ghost btn-sm flex-1">
          <X className="w-3.5 h-3.5" />
          Cancel
        </button>
        <button
          onClick={onVerify}
          disabled={loading || token.length < 6}
          className="btn-primary btn-sm flex-1"
        >
          {loading ? (
            <motion.span
              className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
            />
          ) : (
            <Check className="w-3.5 h-3.5" />
          )}
          Verify & Enable
        </button>
      </div>
    </motion.div>
  )
}