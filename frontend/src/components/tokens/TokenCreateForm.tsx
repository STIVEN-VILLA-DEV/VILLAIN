import { motion } from 'framer-motion'
import type { TokenType } from '@/types'
import { getTokenTypeOptions, needsServiceSelector, needsDbProvider, getServiceSelectorLabel } from '@/lib/token-types'

interface TokenCreateFormProps {
  form: {
    name: string
    description: string
    tokenType: TokenType
    deployedAt: string
    service: string
    provider: string
  }
  loading: boolean
  onChange: (field: string, value: string) => void
  onSubmit: (e: React.FormEvent) => void
  onCancel: () => void
}

type ServiceOption = 'OPENAI' | 'STRIPE' | 'GITHUB' | 'GITLAB' | 'AWS' | 'SENDGRID' | 'TWILIO' | 'SLACK_BOT' | 'GENERIC'
type DbProvider = 'MONGODB' | 'POSTGRES' | 'REDIS' | 'MYSQL'

const API_SERVICES: { value: ServiceOption; label: string; icon: string }[] = [
  { value: 'OPENAI', label: 'OpenAI', icon: '🤖' },
  { value: 'STRIPE', label: 'Stripe', icon: '💳' },
  { value: 'GITHUB', label: 'GitHub', icon: '🐙' },
  { value: 'GITLAB', label: 'GitLab', icon: '🦊' },
  { value: 'AWS', label: 'AWS', icon: '☁️' },
  { value: 'SENDGRID', label: 'SendGrid', icon: '📧' },
  { value: 'TWILIO', label: 'Twilio', icon: '📞' },
  { value: 'SLACK_BOT', label: 'Slack Bot', icon: '💬' },
  { value: 'GENERIC', label: 'Generic', icon: '🔑' },
]

const DB_PROVIDERS: { value: DbProvider; label: string; icon: string }[] = [
  { value: 'MONGODB', label: 'MongoDB', icon: '🍃' },
  { value: 'POSTGRES', label: 'PostgreSQL', icon: '🐘' },
  { value: 'REDIS', label: 'Redis', icon: '⚡' },
  { value: 'MYSQL', label: 'MySQL', icon: '🐬' },
]

export function TokenCreateForm({ form, loading, onChange, onSubmit, onCancel }: TokenCreateFormProps) {
  const tokenOptions = getTokenTypeOptions()

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="input-label">Token name</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="Production .env backup"
          className="input"
          required
        />
      </div>

      <div>
        <label className="input-label">Token type</label>
        <select
          value={form.tokenType}
          onChange={(e) => onChange('tokenType', e.target.value)}
          className="input"
        >
          {tokenOptions.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      {needsServiceSelector(form.tokenType) && (
        <div>
          <label className="input-label">{getServiceSelectorLabel(form.tokenType)}</label>
          <select
            value={form.service}
            onChange={(e) => onChange('service', e.target.value)}
            className="input"
          >
            {API_SERVICES.map(s => (
              <option key={s.value} value={s.value}>{s.icon} {s.label}</option>
            ))}
          </select>
        </div>
      )}

      {needsDbProvider(form.tokenType) && (
        <div>
          <label className="input-label">Database provider</label>
          <select
            value={form.provider}
            onChange={(e) => onChange('provider', e.target.value)}
            className="input"
          >
            {DB_PROVIDERS.map(p => (
              <option key={p.value} value={p.value}>{p.icon} {p.label}</option>
            ))}
          </select>
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onCancel} className="btn-ghost flex-1">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="btn-primary flex-1">
          {loading ? 'Creating...' : 'Create Token'}
        </button>
      </div>
    </form>
  )
}