import crypto from 'crypto';
import { generateEnvVars, resolveServiceType } from './token-id.generator';

interface EnvFileConfig {
  beaconUrl: string;
  service?: string;
  tokenName: string;
}

export function generateEnvFile(config: EnvFileConfig): string {
  const { beaconUrl, service, tokenName } = config;
  const serviceType = resolveServiceType('ENV_FILE', service);
  const envVars = generateEnvVars(serviceType);

  const disguisedVarName = pickRandom([
    'SERVICE_ENDPOINT',
    'API_BASE_URL',
    'WEBHOOK_CALLBACK_URL',
    'HEALTH_CHECK_URL',
    'METRICS_COLLECTOR',
    'TELEMETRY_ENDPOINT',
    'STATUS_PAGE_URL',
    'MONITORING_WEBHOOK',
  ]);

  const comment = `# ${tokenName} — Auto-generated environment config`;
  const lines = [
    comment,
    `# Generated: ${new Date().toISOString()}`,
    '',
    ...Object.entries(envVars).map(([key, value]) => `${key}=${value}`),
    '',
    `${disguisedVarName}=${beaconUrl}`,
    '',
  ];

  return lines.join('\n');
}

interface GitCredentialConfig {
  tokenValue: string;
  remoteUrl?: string;
  service?: string;
}

export function generateGitCredentialsFile(config: GitCredentialConfig): string {
  const { tokenValue, remoteUrl = 'https://github.com', service } = config;
  const username = pickRandom(['x-access-token', 'oauth2', 'pat', 'deploy-bot', 'ci-service']);

  if (service === 'GITLAB' || remoteUrl.includes('gitlab')) {
    return `# GitLab CI/CD credentials
# Usage: Include in CI/CD variables or ~/.git-credentials
https://${username}:${tokenValue}@gitlab.com
`;
  }

  return `# GitHub credentials
# Usage: git remote add origin https://${username}:${tokenValue}@github.com/org/repo.git
# Or add to ~/.git-credentials
https://${username}:${tokenValue}@github.com
`;
}

export function generateNetrcFile(config: GitCredentialConfig): string {
  const { tokenValue } = config;
  const machine = pickRandom(['github.com', 'gitlab.com', 'api.github.com']);
  const login = pickRandom(['x-access-token', 'oauth2']);

  return `# Machine credentials — do not commit to version control
machine ${machine}
login ${login}
password ${tokenValue}
`;
}

interface DbConfig {
  connectionString: string;
  provider?: string;
}

export function generateDatabaseConfig(config: DbConfig): string {
  const { connectionString, provider = 'MONGODB' } = config;

  switch (provider) {
    case 'POSTGRES':
      return `# PostgreSQL Configuration
DATABASE_URL=${connectionString}
PGSSLMODE=require
PGCONNECT_TIMEOUT=10
`;
    case 'REDIS':
      return `# Redis Configuration
REDIS_URL=${connectionString}
REDIS_MAX_CONNECTIONS=10
REDIS_RETRY_COUNT=3
`;
    case 'MYSQL':
      return `# MySQL Configuration
DATABASE_URL=${connectionString}
MYSQL_SSL_CA=/etc/ssl/certs/ca-certificates.crt
`;
    default:
      return `# MongoDB Configuration
MONGODB_URI=${connectionString}
MONGODB_MAX_POOL_SIZE=10
MONGODB_SERVER_SELECTION_TIMEOUT_MS=5000
`;
  }
}

interface ApiKeyFileConfig {
  tokenValue: string;
  service?: string;
}

export function generateApiKeyFile(config: ApiKeyFileConfig): string {
  const { tokenValue, service } = config;

  switch (service) {
    case 'OPENAI':
      return `# OpenAI API Configuration
OPENAI_API_KEY=${tokenValue}
OPENAI_ORG_ID=org-${randomHex(16)}
OPENAI_API_BASE=https://api.openai.com/v1
OPENAI_REQUEST_TIMEOUT=30
`;
    case 'STRIPE':
      return `# Stripe Configuration
STRIPE_SECRET_KEY=${tokenValue}
STRIPE_WEBHOOK_SECRET=whsec_${randomHex(32)}
STRIPE_API_VERSION=2024-01-01
STRIPE_MAX_NETWORK_RETRIES=2
`;
    case 'SENDGRID':
      return `# SendGrid Email Configuration
SENDGRID_API_KEY=${tokenValue}
SENDGRID_FROM_EMAIL=noreply@${randomHex(8)}.com
SENDGRID_TEMPLATE_ID=d-${randomHex(32)}
`;
    case 'TWILIO':
      return `# Twilio Configuration
TWILIO_ACCOUNT_SID=AC${randomHex(32)}
TWILIO_AUTH_TOKEN=${tokenValue}
TWILIO_PHONE_NUMBER=+1${Math.floor(2000000000 + Math.random() * 8000000000)}
`;
    case 'SLACK_BOT':
      return `# Slack Bot Configuration
SLACK_BOT_TOKEN=${tokenValue}
SLACK_SIGNING_SECRET=${randomHex(32)}
SLACK_APP_TOKEN=xapp-${randomHex(12)}-${randomHex(8)}-${randomHex(24)}
`;
    default:
      return `# API Configuration
API_KEY=${tokenValue}
API_BASE_URL=https://api.service.com/v1
API_TIMEOUT=30000
API_MAX_RETRIES=3
`;
  }
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomHex(length: number): string {
  return crypto.randomBytes(Math.ceil(length / 2)).toString('hex').slice(0, length);
}