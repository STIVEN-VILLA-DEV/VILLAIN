import type { TokenType } from '@/types'
import { TOKEN_TYPE_LABELS, TOKEN_TYPE_ICONS } from '@/lib/utils'

interface FileTypeOption {
  type: string
  label: string
  icon: string
}

export function getFileTypes(type: TokenType): FileTypeOption[] {
  switch (type) {
    case 'ENV_FILE':
      return [{ type: 'env', label: '.env file', icon: '📄' }]
    case 'GIT_CREDENTIAL':
      return [
        { type: 'git-credentials', label: '.git-credentials', icon: '🔐' },
        { type: 'netrc', label: '.netrc file', icon: '🗝️' },
      ]
    case 'API_KEY':
      return [{ type: 'api-key-config', label: 'Config file', icon: '📋' }]
    case 'DATABASE_ENTRY':
      return [{ type: 'database-config', label: 'DB config', icon: '🗄️' }]
    case 'URL_REDIRECT':
      return []
    default:
      return []
  }
}

export function needsServiceSelector(type: TokenType): boolean {
  return ['API_KEY', 'GIT_CREDENTIAL', 'ENV_FILE'].includes(type)
}

export function needsDbProvider(type: TokenType): boolean {
  return type === 'DATABASE_ENTRY'
}

export function getServiceSelectorLabel(type: TokenType): string {
  if (type === 'GIT_CREDENTIAL') return 'Git provider'
  if (type === 'ENV_FILE') return 'Service for env vars'
  return 'Service to impersonate'
}

export function getTokenTypeOptions(): { value: TokenType; label: string }[] {
  const types: TokenType[] = ['ENV_FILE', 'API_KEY', 'GIT_CREDENTIAL', 'DATABASE_ENTRY', 'URL_REDIRECT']
  return types.map(t => ({
    value: t,
    label: `${TOKEN_TYPE_ICONS[t]} ${TOKEN_TYPE_LABELS[t]}`,
  }))
}

export function buildCreatePayload(form: {
  name: string
  description: string
  tokenType: TokenType
  deployedAt: string
  service: string
  provider: string
}): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    name: form.name,
    description: form.description,
    tokenType: form.tokenType,
    deployedAt: form.deployedAt,
  }
  if (needsServiceSelector(form.tokenType)) payload.service = form.service
  if (needsDbProvider(form.tokenType)) payload.provider = form.provider
  return payload
}