import { motion } from 'framer-motion'
import { AlertTriangle } from 'lucide-react'

interface MfaDisabledProps {
  onEnable: () => void
}

export function MfaDisabled({ onEnable }: MfaDisabledProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      <div className="flex items-start gap-3 p-3 rounded-lg bg-zinc-900/30 border border-zinc-800/40">
        <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
        <div className="text-xs text-zinc-400">
          <p className="text-white font-medium mb-1">Not protected</p>
          <p>Your account is not protected with two-factor authentication. Enable it for an extra layer of security.</p>
        </div>
      </div>
      <button onClick={onEnable} className="btn-primary btn-sm">
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h2M4 12h2m10 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
        </svg>
        Enable 2FA
      </button>
    </motion.div>
  )
}