import { motion } from 'framer-motion'
import { Shield, Activity, AlertTriangle, ZapOff, TrendingUp } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import type { DashboardStats, Activation } from '@/types'
import { TOKEN_TYPE_LABELS } from '@/lib/utils'
import { StatCard } from '@/components/dashboard/StatCard'
import { ActivationRow } from '@/components/dashboard/ActivationRow'

const stagger = {
  container: { animate: { transition: { staggerChildren: 0.07 } } },
  item: {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
  },
}

interface StatCardData {
  label: string
  value: number
  icon: React.ComponentType<{ className?: string }>
  color: string
  sub: string
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await api.get('/tokens/stats')
      return response.data.data
    },
    refetchInterval: 30000,
  })

  if (isLoading) return (
    <div className="p-6 space-y-4">
      <div className="skeleton h-8 w-48 rounded-lg" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}
      </div>
      <div className="skeleton h-64 rounded-xl" />
    </div>
  )

  const statCards: StatCardData[] = [
    { label: 'Total Tokens', value: stats?.total ?? 0, icon: Shield, color: 'bg-blue-500', sub: 'All time' },
    { label: 'Active', value: stats?.active ?? 0, icon: Activity, color: 'bg-emerald-500', sub: 'Listening' },
    { label: 'Triggered', value: stats?.triggered ?? 0, icon: AlertTriangle, color: 'bg-villain-500', sub: 'Alerts fired' },
    { label: 'Disabled', value: stats?.disabled ?? 0, icon: ZapOff, color: 'bg-zinc-500', sub: 'Inactive' },
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-4 h-4 text-villain-500" />
          <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">System Overview</span>
        </div>
        <h1 className="font-display text-2xl font-bold text-white">Dashboard</h1>
      </motion.div>

      <motion.div
        variants={stagger.container}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
      >
        {statCards.map(s => <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} color={s.color} sub={s.sub} />)}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-villain-500 animate-pulse-slow" />
            <h2 className="font-semibold text-white text-sm">Recent Activations</h2>
          </div>
          <span className="text-xs font-mono text-zinc-600">Live feed</span>
        </div>

        {!stats?.recentActivations?.length ? (
          <div className="text-center py-12">
            <Shield className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500 text-sm">No activations yet</p>
            <p className="text-zinc-700 text-xs mt-1">Deploy tokens to start monitoring</p>
          </div>
        ) : (
          <div>
            {stats.recentActivations.map(a => <ActivationRow key={a.id} a={a} />)}
          </div>
        )}
      </motion.div>
    </div>
  )
}