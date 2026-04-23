import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Shield, RefreshCw, Search, X } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import type { HoneyToken, TokenStatus, ApiResponse } from '@/types'
import { TOKEN_TYPE_LABELS, TOKEN_TYPE_ICONS, timeAgo, cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import { StatusBadge } from '@/components/tokens/StatusBadge'
import { CopyButton } from '@/components/tokens/CopyButton'
import { CreateTokenModal } from '@/components/tokens/CreateTokenModal'

interface TokenCardProps {
  token: HoneyToken
  onDelete: (id: string) => void
  onView: (t: HoneyToken) => void
}

function TokenCard({ token, onDelete, onView }: TokenCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="card-hover p-4 cursor-pointer group"
      onClick={() => onView(token)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-surface-300 border border-surface-500 flex items-center justify-center text-base shrink-0">
            {TOKEN_TYPE_ICONS[token.tokenType]}
          </div>
          <div className="min-w-0">
            <div className="font-medium text-white text-sm truncate">{token.name}</div>
            <div className="text-xs text-zinc-500 font-mono truncate">{TOKEN_TYPE_LABELS[token.tokenType]}</div>
          </div>
        </div>
        <StatusBadge status={token.status} />
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-400/30">
        <div className="flex items-center gap-3 text-xs text-zinc-600">
          <span className="font-mono">{token.pingCount} hits</span>
          {token.lastPingAt && <span>Last: {timeAgo(token.lastPingAt)}</span>}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <CopyButton text={token.beaconUrl || ''} />
          <button
            onClick={e => { e.stopPropagation(); onDelete(token.id) }}
            className="p-1.5 rounded-md hover:bg-red-950/60 text-zinc-500 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

interface TokenDetailModalProps {
  token: HoneyToken
  onClose: () => void
}

function TokenDetailModal({ token, onClose }: TokenDetailModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="relative w-full max-w-lg card p-6 z-10"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
      >
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{TOKEN_TYPE_ICONS[token.tokenType]}</span>
            <div>
              <h2 className="font-bold text-white text-lg">{token.name}</h2>
              <p className="text-xs text-zinc-500 font-mono">{TOKEN_TYPE_LABELS[token.tokenType]}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-400 text-zinc-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="input-label">Status</p>
              <StatusBadge status={token.status} />
            </div>
            <div>
              <p className="input-label">Hits</p>
              <p className="font-mono text-white">{token.pingCount}</p>
            </div>
          </div>

          <div>
            <p className="input-label">Beacon URL</p>
            <div className="flex items-center gap-2">
              <div className="code-block flex-1 text-xs truncate">{token.beaconUrl}</div>
              <CopyButton text={token.beaconUrl || ''} />
            </div>
          </div>

          <div>
            <p className="input-label">Token ID</p>
            <div className="flex items-center gap-2">
              <div className="code-block flex-1 text-xs">{token.tokenId}</div>
              <CopyButton text={token.tokenId} />
            </div>
          </div>

          <div className="text-xs text-zinc-600 pt-2 border-t border-surface-400/40">
            Created {timeAgo(token.createdAt)}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default function TokensPage() {
  const queryClient = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<TokenStatus | 'ALL'>('ALL')
  const [selected, setSelected] = useState<HoneyToken | null>(null)

  const { data: tokens = [], isLoading, refetch } = useQuery<HoneyToken[]>({
    queryKey: ['tokens'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<{ tokens: HoneyToken[] }>>('/tokens')
      return data.data?.tokens || []
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/tokens/${id}`),
    onSuccess: () => {
      toast.success('Token deleted')
      queryClient.invalidateQueries({ queryKey: ['tokens'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      queryClient.invalidateQueries({ queryKey: ['activations'] })
    }
  })

  const handleDelete = (id: string) => {
    if (confirm('Delete this token? All activations will be removed.')) {
      deleteMutation.mutate(id)
    }
  }

  const filtered = tokens.filter(t => {
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'ALL' || t.status === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-4 h-4 text-villain-500" />
            <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Honeytoken Management</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Tokens</h1>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Token
        </button>
      </div>

      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tokens..."
            className="input pl-9 py-2 text-sm"
          />
        </div>
        {(['ALL', 'ACTIVE', 'TRIGGERED', 'DISABLED'] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-mono border transition-all',
              filterStatus === s ? 'bg-villain-950/60 border-villain-800/60 text-villain-300' : 'border-surface-500 text-zinc-500'
            )}
          >
            {s}
          </button>
        ))}
        <button onClick={() => refetch()} className="p-2 rounded-lg hover:bg-surface-300 text-zinc-500">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-36 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center">
          <Shield className="w-12 h-12 text-zinc-700 mb-4" />
          <p className="text-zinc-400 font-medium">No tokens created</p>
          <p className="text-zinc-600 text-sm mt-1 mb-6">Create your first honeytoken to start monitoring</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Create Token
          </button>
        </div>
      ) : (
        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map(t => <TokenCard key={t.id} token={t} onDelete={handleDelete} onView={setSelected} />)}
          </AnimatePresence>
        </motion.div>
      )}

      <AnimatePresence>
        {selected && (
          <TokenDetailModal token={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>

      <CreateTokenModal open={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  )
}