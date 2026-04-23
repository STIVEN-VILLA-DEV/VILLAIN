import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const TOKEN_TYPE_LABELS: Record<string, string> = {
  ENV_FILE:        '.env File',
  API_KEY:         'API Key',
  GIT_CREDENTIAL:  'Git Credential',
  DATABASE_ENTRY:  'DB Entry',
  URL_REDIRECT:    'URL Redirect',
}

export const TOKEN_TYPE_ICONS: Record<string, string> = {
  ENV_FILE:        '🔒',
  API_KEY:         '🔑',
  GIT_CREDENTIAL:  '🐙',
  DATABASE_ENTRY:  '🗄️',
  URL_REDIRECT:    '🔗',
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}