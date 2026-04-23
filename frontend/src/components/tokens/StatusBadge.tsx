import { FC } from 'react'
import { cn } from '@/lib/utils'
import { TokenStatus } from '@/types'

const statusConfig: Record<TokenStatus, { class: string; dot: string }> = {
  ACTIVE:    { class: 'badge-active',   dot: 'bg-emerald-400' },
  TRIGGERED: { class: 'badge-triggered', dot: 'bg-villain-400' },
  DISABLED: { class: 'badge-disabled', dot: 'bg-zinc-500' },
  EXPIRED:   { class: 'badge-expired', dot: 'bg-amber-500' },
}

interface StatusBadgeProps {
  status: TokenStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status]
  return (
    <span className={cn('badge', config.class)}>
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dot)} />
      {status}
    </span>
  )
}