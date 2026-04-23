import { FC, ElementType } from 'react'
import { motion } from 'framer-motion'

interface StatCardProps {
  label: string
  value: number
  icon: ElementType
  color: string
  sub?: string
}

const stagger = {
  item: {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
  },
}

export function StatCard({ label, value, icon: Icon, color, sub }: StatCardProps) {
  return (
    <motion.div variants={stagger.item} className="card p-5 relative overflow-hidden group hover:border-surface-500 transition-colors">
      <div className={`absolute top-0 left-0 w-1 h-full ${color} rounded-l-xl`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-wider font-mono mb-1">{label}</p>
          <p className="text-3xl font-display font-bold text-white">{value}</p>
          {sub && <p className="text-xs text-zinc-600 mt-1">{sub}</p>}
        </div>
        <div className={`p-2.5 rounded-xl ${color.replace('bg-', 'bg-').replace('-500', '-950/60')} border border-current/10`}>
          <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
    </motion.div>
  )
}