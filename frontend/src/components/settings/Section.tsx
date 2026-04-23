import { FC, ReactNode } from 'react'
import { motion } from 'framer-motion'

interface SectionProps {
  title: string
  icon: FC<{ className?: string }>
  children: ReactNode
}

export function Section({ title, icon: Icon, children }: SectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5"
    >
      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-surface-400/40">
        <Icon className="w-4 h-4 text-villain-500" />
        <h2 className="font-semibold text-white text-sm">{title}</h2>
      </div>
      {children}
    </motion.div>
  )
}