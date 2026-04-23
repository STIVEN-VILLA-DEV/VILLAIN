import { motion } from 'framer-motion'
import { Clock } from 'lucide-react'
import type { Activation } from '@/types'
import { TOKEN_TYPE_LABELS, timeAgo } from '@/lib/utils'

interface ActivationRowProps {
  a: Activation
}

export function ActivationRow({ a }: ActivationRowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-start gap-3 py-3 border-b border-surface-400/30 last:border-0 group"
    >
      <div className="w-2 h-2 rounded-full bg-villain-500 mt-1.5 shrink-0 animate-pulse-slow" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-white truncate">
            {a.token?.name || 'Unknown token'}
          </span>
          <span className="badge badge-triggered text-xs">
            {TOKEN_TYPE_LABELS[a.token?.tokenType || ''] || a.token?.tokenType}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
          <span className="font-mono text-xs text-zinc-500">{a.ipAddress}</span>
          {a.country && <span className="text-xs text-zinc-600">{[a.city, a.country].filter(Boolean).join(', ')}</span>}
        </div>
      </div>
      <span className="text-xs text-zinc-600 font-mono shrink-0 flex items-center gap-1">
        <Clock className="w-3 h-3" />
        {timeAgo(a.createdAt)}
      </span>
    </motion.div>
  )
}