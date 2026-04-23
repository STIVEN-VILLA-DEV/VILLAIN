import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import type { HoneyToken, TokenType, ApiResponse } from '@/types'
import { buildCreatePayload } from '@/lib/token-types'
import toast from 'react-hot-toast'
import { TokenCreateForm } from './TokenCreateForm'
import { TokenCreatedView } from './TokenCreatedView'

interface CreateTokenModalProps {
  open: boolean
  onClose: () => void
}

const defaultForm = {
  name: '',
  description: '',
  tokenType: 'ENV_FILE' as TokenType,
  deployedAt: '',
  service: 'OPENAI',
  provider: 'MONGODB',
}

export function CreateTokenModal({ open, onClose }: CreateTokenModalProps) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(defaultForm)
  const [result, setResult] = useState<(HoneyToken & { tokenValue?: string }) | null>(null)

  const mutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { data } = await api.post<ApiResponse<HoneyToken & { metadata?: Record<string, unknown> }>>('/tokens', payload)
      return data.data
    },
    onSuccess: (data) => {
      const tokenData = data as HoneyToken & { tokenValue?: string }
      if (['API_KEY', 'GIT_CREDENTIAL', 'DATABASE_ENTRY'].includes(form.tokenType)) {
        tokenData.tokenValue = tokenData.tokenId
      }
      setResult(tokenData)
      queryClient.invalidateQueries({ queryKey: ['tokens'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to create token'
      toast.error(msg)
    }
  })

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload = buildCreatePayload(form)
    mutation.mutate(payload as never)
  }

  const handleClose = () => {
    setForm(defaultForm)
    setResult(null)
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          <motion.div
            className="relative w-full max-w-md card p-6 z-10"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-white text-lg">
                {result ? 'Token Created' : 'New Honeytoken'}
              </h2>
              <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-surface-400 text-zinc-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            {result ? (
              <TokenCreatedView token={result} onClose={handleClose} />
            ) : (
              <TokenCreateForm
                form={form}
                loading={mutation.isPending}
                onChange={handleChange}
                onSubmit={handleSubmit}
                onCancel={handleClose}
              />
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}