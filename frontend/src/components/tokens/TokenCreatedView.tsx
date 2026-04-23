import { motion } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import type { HoneyToken } from '@/types'
import { CopyButton } from './CopyButton'
import { getFileTypes } from '@/lib/token-types'

interface TokenCreatedViewProps {
  token: HoneyToken & { tokenValue?: string }
  onClose: () => void
}

export function TokenCreatedView({ token, onClose }: TokenCreatedViewProps) {
  const fileTypes = getFileTypes(token.tokenType)

  const downloadFile = (tokenId: string, fileType: string) => {
    const base = window.location.origin
    window.open(`${base}/api/beacon/dl/${tokenId}/${fileType}`, '_blank')
  }

  const openBeaconUrl = (url: string) => {
    window.open(url, '_blank')
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-400">
        {token.tokenType === 'URL_REDIRECT'
          ? 'Your redirect link is ready. Share it as a short link.'
          : 'Your honeytoken is ready.'}
      </p>

      {fileTypes.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {fileTypes.map(ft => (
            <motion.button
              key={ft.type}
              onClick={() => downloadFile(token.tokenId, ft.type)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-300 border border-surface-500 text-xs text-zinc-300 hover:bg-surface-400 hover:text-white transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span>{ft.icon}</span>
              <span className="font-mono">{ft.label}</span>
            </motion.button>
          ))}
        </div>
      )}

      <div>
        <label className="input-label">Beacon URL</label>
        <div className="flex items-center gap-2 code-block text-xs">
          <span className="flex-1 truncate">{token.beaconUrl}</span>
          {token.beaconUrl && <CopyButton text={token.beaconUrl} />}
          {token.tokenType === 'URL_REDIRECT' && token.beaconUrl && (
            <button
              onClick={() => openBeaconUrl(token.beaconUrl!)}
              className="p-1.5 rounded-md hover:bg-surface-400 text-zinc-500 hover:text-zinc-200 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {token.tokenValue && (
        <div>
          <label className="input-label">Token Value</label>
          <div className="flex items-center gap-2 code-block text-xs">
            <span className="flex-1 break-all">{String(token.tokenValue)}</span>
            <CopyButton text={String(token.tokenValue)} />
          </div>
        </div>
      )}

      <motion.button
        onClick={onClose}
        className="btn-primary w-full mt-2"
        whileTap={{ scale: 0.98 }}
      >
        Done
      </motion.button>
    </div>
  )
}