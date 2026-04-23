import { motion } from 'framer-motion'
import { Activity, MapPin, Monitor, Clock, Globe, RefreshCw, AlertTriangle } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import type { Activation, ApiResponse } from '@/types'
import { TOKEN_TYPE_LABELS, formatDate, timeAgo } from '@/lib/utils'

export default function ActivityPage() {
  const { data: activations, isLoading, refetch, isRefetching } = useQuery<Activation[]>({
    queryKey: ['activations'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<{ activations: Activation[] }>>('/tokens/activations?limit=100')
      return response.data.data?.activations || []
    },
    refetchInterval: 30000, 
  })

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-4 h-4 text-villain-500" />
            <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Intrusion Events</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Activity Feed</h1>
        </div>
        <button onClick={() => refetch()} className="btn-ghost btn-sm gap-2" disabled={isLoading || isRefetching}>
          <RefreshCw className={`w-3.5 h-3.5 ${(isLoading || isRefetching) ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
        </div>
      ) : !activations || activations.length === 0 ? (
        <div className="text-center py-20">
          <Activity className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-400 font-medium">No activations recorded</p>
          <p className="text-zinc-600 text-sm mt-1">Events will appear here when tokens are triggered</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activations.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04, duration: 0.3 }}
              className="card p-4 hover:border-surface-500 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-villain-950/60 border border-villain-800/40 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="w-4 h-4 text-villain-400" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="font-semibold text-white text-sm">{a.token?.name || 'Unknown'}</span>
                    <span className="badge badge-triggered text-xs">
                      {TOKEN_TYPE_LABELS[a.token?.tokenType || ''] || a.token?.tokenType}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Globe className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                      <span className="font-mono">{a.ipAddress}</span>
                    </div>

                    {(a.city || a.country) && (
                      <div className="flex items-center gap-2 text-zinc-400">
                        <MapPin className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                        <span>{[a.city, a.country].filter(Boolean).join(', ')}</span>
                      </div>
                    )}

                    {a.userAgent && (
                      <div className="flex items-center gap-2 text-zinc-500 sm:col-span-2">
                        <Monitor className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                        <span className="truncate">{a.userAgent.slice(0, 120)}</span>
                      </div>
                    )}

                    {a.referrer && (
                      <div className="flex items-center gap-2 text-zinc-500">
                        <span className="text-zinc-700">ref:</span>
                        <span className="truncate">{a.referrer}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 text-zinc-600 text-xs font-mono shrink-0">
                  <Clock className="w-3 h-3" />
                  <span title={formatDate(a.createdAt)}>{timeAgo(a.createdAt)}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
