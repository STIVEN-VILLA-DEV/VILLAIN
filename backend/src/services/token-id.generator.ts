import crypto from 'crypto';

export type ServiceType =
  | 'OPENAI'
  | 'STRIPE'
  | 'GITHUB'
  | 'GITLAB'
  | 'AWS'
  | 'SENDGRID'
  | 'TWILIO'
  | 'SLACK_BOT'
  | 'GENERIC';


const ALPHANUM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const ALPHANUM_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ALPHANUM_LOWER = 'abcdefghijklmnopqrstuvwxyz0123456789';

const SERVICE_PREFIXES: Record<ServiceType, string[]> = {
  OPENAI: ['sk-proj-', 'sk-'],
  STRIPE: ['sk_live_', 'sk_test_', 'rk_live_', 'rk_test_'],
  GITHUB: ['ghp_', 'github_pat_'],
  GITLAB: ['glpat-'],
  AWS: ['AKIA'],
  SENDGRID: ['SG.'],
  TWILIO: ['SK'],
  SLACK_BOT: ['xoxb-', 'xoxp-', 'xapp-'],
  GENERIC: ['token_'],
};

function randomBytes(length: number, charset = ALPHANUM): string {
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += charset[bytes[i] % charset.length];
  }
  return result;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateOpenAIKey(): string {
  const prefix = pickRandom(SERVICE_PREFIXES.OPENAI);
  const suffix = randomBytes(48, ALPHANUM);
  return prefix + suffix;
}

function generateStripeKey(): string {
  const prefix = pickRandom(SERVICE_PREFIXES.STRIPE);
  const suffix = randomBytes(32, ALPHANUM);
  return prefix + suffix;
}

function generateGitHubToken(): string {
  const prefix = pickRandom(SERVICE_PREFIXES.GITHUB);
  if (prefix === 'github_pat_') {
    return `github_pat_11${randomBytes(10, ALPHANUM_UPPER)}_${randomBytes(82, ALPHANUM)}`;
  }
  return prefix + randomBytes(36, ALPHANUM);
}

function generateGitLabToken(): string {
  return pickRandom(SERVICE_PREFIXES.GITLAB) + randomBytes(26, ALPHANUM);
}

function generateAWSAccessKey(): string {
  return pickRandom(SERVICE_PREFIXES.AWS) + randomBytes(16, ALPHANUM_UPPER);
}

function generateAWSSecretKey(): string {
  const charset = ALPHANUM + '/+';
  return randomBytes(40, charset);
}

function generateSendGridKey(): string {
  const p1 = randomBytes(22, ALPHANUM);
  const p2 = randomBytes(22, ALPHANUM);
  const p3 = randomBytes(43, ALPHANUM + '-_');
  return `SG.${p1}.${p2}.${p3}`;
}

function generateTwilioKey(): string {
  return pickRandom(SERVICE_PREFIXES.TWILIO) + randomBytes(32, '0123456789abcdef');
}

function generateSlackBotToken(): string {
  const prefix = pickRandom(SERVICE_PREFIXES.SLACK_BOT);
  switch (prefix) {
    case 'xoxb-':
      return `xoxb-${randomBytes(12, ALPHANUM)}-${randomBytes(12, ALPHANUM)}-${randomBytes(24, ALPHANUM)}`;
    case 'xoxp-':
      return `xoxp-${randomBytes(12, ALPHANUM)}-${randomBytes(12, ALPHANUM)}-${randomBytes(12, ALPHANUM)}-${randomBytes(24, ALPHANUM)}`;
    default:
      return `xapp-${randomBytes(12, ALPHANUM)}-${randomBytes(8, ALPHANUM)}-${randomBytes(24, ALPHANUM)}`;
  }
}

export function generateGenericId(): string {
  const bytes = crypto.randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; 
  bytes[8] = (bytes[8] & 0x3f) | 0x80; 
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}


export function generateApiSecret(service: ServiceType): string {
  switch (service) {
    case 'OPENAI':
      return generateOpenAIKey();
    case 'STRIPE':
      return generateStripeKey();
    case 'GITHUB':
      return generateGitHubToken();
    case 'GITLAB':
      return generateGitLabToken();
    case 'AWS':
      return generateAWSAccessKey();
    case 'SENDGRID':
      return generateSendGridKey();
    case 'TWILIO':
      return generateTwilioKey();
    case 'SLACK_BOT':
      return generateSlackBotToken();
    case 'GENERIC':
    default:
      return generateGenericId();
  }
}


export function generatePixelEventId(): string {
  const prefix = pickRandom(['tid', 'px', 'evt']);
  const separator = prefix === 'evt' ? '-' : '_';
  const suffix = randomBytes(12, '0123456789abcdef');
  return `${prefix}${separator}${suffix}`;
}


export function generateShortLinkId(): string {
  return randomBytes(6, ALPHANUM);
}


export function generateDatabaseConnection(provider: string): string {
  const username = pickRandom(['app-reader', 'readonly', 'deploy-bot', 'ci-pipeline', 'analytics-svc']);
  const password = randomBytes(16, ALPHANUM);
  const db = pickRandom(['analytics', 'main', 'production', 'app_data', 'reporting']);

  switch (provider) {
    case 'MONGODB': {
      const cluster = `cluster-prod-${randomBytes(6, ALPHANUM_LOWER)}`;
      const region = pickRandom(['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1']);
      return `mongodb+srv://${username}:${password}@${cluster}.${region}.mongodb.net/${db}?retryWrites=true`;
    }
    case 'POSTGRES': {
      const host = `db-replica-prod.cluster-${randomBytes(6, ALPHANUM_LOWER)}.us-east-1.rds.amazonaws.com`;
      return `postgresql://${username}:${password}@${host}:5432/${db}?sslmode=require`;
    }
    case 'REDIS': {
      const host = `cache-prod.${randomBytes(6, ALPHANUM_LOWER)}.0001.use1.cache.amazonaws.com`;
      return `redis://:${password}@${host}:6379/0`;
    }
    case 'MYSQL': {
      const host = `mysql-prod.${randomBytes(6, ALPHANUM_LOWER)}.us-east-1.rds.amazonaws.com`;
      return `mysql://${username}:${password}@${host}:3306/${db}`;
    }
    default:
      return `service://${username}:${password}@host/${db}`;
  }
}

export function generateGitRemoteUrl(service: string, orgName?: string): string {
  const org = orgName || pickRandom(['engineering', 'platform', 'infra', 'devops', 'backend-team']);
  const repo = pickRandom(['app-config', 'backend-api', 'deploy-scripts', 'infrastructure', 'shared-lib', 'data-pipeline']);

  switch (service) {
    case 'GITHUB':
      return `https://github.com/${org}/${repo}.git`;
    case 'GITLAB':
      return `https://gitlab.com/${org}/${repo}.git`;
    case 'BITBUCKET':
      return `https://bitbucket.org/${org}/${repo}.git`;
    default:
      return `https://github.com/${org}/${repo}.git`;
  }
}

export function generateEnvVars(service: ServiceType): Record<string, string> {
  switch (service) {
    case 'OPENAI':
      return {
        OPENAI_API_KEY: generateOpenAIKey(),
        OPENAI_ORG: `org-${randomBytes(16, ALPHANUM_LOWER)}`,
      };
    case 'STRIPE':
      return {
        STRIPE_SECRET_KEY: generateStripeKey(),
        STRIPE_PUBLISHABLE_KEY: `pk_live_${randomBytes(32, ALPHANUM)}`,
        STRIPE_WEBHOOK_SECRET: `whsec_${randomBytes(32, ALPHANUM)}`,
      };
    case 'AWS':
      return {
        AWS_ACCESS_KEY_ID: generateAWSAccessKey(),
        AWS_SECRET_ACCESS_KEY: generateAWSSecretKey(),
        AWS_DEFAULT_REGION: pickRandom(['us-east-1', 'us-west-2', 'eu-west-1']),
      };
    case 'SENDGRID':
      return {
        SENDGRID_API_KEY: generateSendGridKey(),
        SENDGRID_FROM_EMAIL: `noreply@${randomBytes(8, ALPHANUM_LOWER)}.com`,
      };
    case 'SLACK_BOT':
      return {
        SLACK_BOT_TOKEN: generateSlackBotToken(),
        SLACK_SIGNING_SECRET: randomBytes(32, '0123456789abcdef'),
      };
    default:
      return { SECRET_KEY: generateGenericId() };
  }
}

export function resolveServiceType(
  tokenType: string,
  metadataService?: string
): ServiceType {
  if (metadataService && metadataService in SERVICE_PREFIXES) {
    return metadataService as ServiceType;
  }

  switch (tokenType) {
    case 'API_KEY':
      return 'OPENAI';
    case 'GIT_CREDENTIAL':
      return 'GITHUB';
    case 'ENV_FILE':
      return 'AWS';
    case 'DATABASE_ENTRY':
      return 'GENERIC';
    default:
      return 'GENERIC';
  }
}
