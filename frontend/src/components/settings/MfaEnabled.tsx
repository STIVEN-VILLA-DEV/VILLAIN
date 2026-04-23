import { motion } from 'framer-motion'
import { Check, Trash2 } from 'lucide-react'

interface MfaEnabledProps {
  onDisable: () => void
  disableLoading: boolean
}

export function MfaEnabled({ onDisable, disableLoading }: MfaEnabledProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      <div className="flex items-center gap-3 p-3 rounded-lg bg-villain-950/30 border border-villain-900/40">
        <div className="w-8 h-8 rounded-full bg-villain-500/20 flex items-center justify-center">
          <Check className="w-4 h-4 text-villain-500" />
        </div>
        <div className="text-xs">
          <p className="text-white font-medium">2FA Enabled</p>
          <p className="text-zinc-500">Your account is protected with authenticator app</p>
        </div>
      </div>
      <button
        onClick={onDisable}
        disabled={disableLoading}
        className="btn-ghost btn-sm text-villain-400 hover:text-villain-300"
      >
        {disableLoading ? (
          <motion.span
            className="w-3.5 h-3.5 border-2 border-villain-500/30 border-t-villain-500 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          />
        ) : (
          <Trash2 className="w-3.5 h-3.5" />
        )}
        Disable 2FA
      </button>
    </motion.div>
  )
}