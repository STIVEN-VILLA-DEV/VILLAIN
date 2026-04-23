import { Response } from 'express';
import { TokenType } from '@prisma/client';
import { generateFakeRequestId, pickRandom, randomHex } from '../utils/crypto';

const REDIRECT_URLS = [
  'https://docs.google.com/document/d/1aBcDeFgHiJkLmNoPqRsTuVwXyZ/edit',
  'https://drive.google.com/file/d/1xYzAbC123/view',
  'https://github.com/org/repo/settings',
  'https://console.aws.amazon.com/console/home',
  'https://app.stripe.com/dashboard',
  'https://platform.openai.com/docs',
  'https://slack.com/signin',
] as const;

const CACHE_NO_STORE = 'no-store, no-cache, must-revalidate, max-age=0';
const CACHE_NO_CACHE = 'no-cache';

interface BeaconResponseHandler {
  readonly tokenType: TokenType;
  handle(res: Response, metadata?: Record<string, string>): void;
}

class UrlRedirectHandler implements BeaconResponseHandler {
  readonly tokenType = TokenType.URL_REDIRECT;

  handle(res: Response, metadata?: Record<string, string>): void {
    const target = metadata?.redirectUrl || pickRandom(REDIRECT_URLS);
    res.setHeader('Cache-Control', CACHE_NO_CACHE);
    res.setHeader('X-Request-Id', generateFakeRequestId());
    res.setHeader('X-Redirect-Reason', 'resource-moved');
    res.status(302).location(target).end();
  }
}

class ApiKeyHandler implements BeaconResponseHandler {
  readonly tokenType = TokenType.API_KEY;

  handle(res: Response, metadata?: Record<string, string>): void {
    const service = metadata?.service || 'DEFAULT';
    this.respond(res, service);
  }

  private respond(res: Response, service: string): void {
    switch (service) {
      case 'OPENAI':
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('openai-organization', `org-${randomHex(16)}`);
        res.setHeader('x-request-id', `req_${randomHex(24)}`);
        res.status(401).json({
          error: {
            message: 'Invalid API key provided. You can find your API key at https://platform.openai.com/account/api-keys.',
            type: 'invalid_request_error',
            param: null,
            code: 'invalid_api_key',
          },
        });
        break;
      case 'STRIPE':
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Request-Id', `req_${randomHex(24)}`);
        res.setHeader('Stripe-Version', '2024-01-01');
        res.status(401).json({
          error: {
            message: 'Invalid API Key provided.',
            type: 'invalid_request_error',
            code: 'invalid_api_key',
            doc_url: 'https://stripe.com/docs/error-codes/invalid-api-key',
          },
        });
        break;
      case 'SENDGRID':
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Server', 'nginx');
        res.status(401).json({
          errors: [{
            message: 'The provided authorization grant is invalid, expired, or revoked',
            field: 'authorization',
            help: 'https://docs.sendgrid.com/api-reference/troubleshooting',
          }],
        });
        break;
      case 'TWILIO':
        res.setHeader('Content-Type', 'application/json');
        res.status(401).json({
          code: 20003,
          message: 'Authenticate — No valid credentials provided',
          more_info: 'https://www.twilio.com/docs/errors/20003',
          status: 401,
        });
        break;
      case 'SLACK_BOT':
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('X-Slack-Req-Id', randomHex(16));
        res.status(401).json({ ok: false, error: 'invalid_auth' });
        break;
      default:
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('X-Request-Id', generateFakeRequestId());
        res.status(401).json({
          error: {
            message: 'Invalid or expired API key. Please check your credentials and try again.',
            type: 'authentication_error',
            code: 'invalid_api_key',
            request_id: `req_${randomHex(16)}`,
          },
        });
    }
  }
}

class GitCredentialHandler implements BeaconResponseHandler {
  readonly tokenType = TokenType.GIT_CREDENTIAL;

  handle(res: Response, metadata?: Record<string, string>): void {
    const service = metadata?.service || 'DEFAULT';
    const reqId = generateFakeRequestId();

    switch (service) {
      case 'GITHUB':
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('X-GitHub-Request-Id', reqId);
        res.setHeader('WWW-Authenticate', 'Basic realm="GitHub"');
        res.status(401).end(
          'remote: Invalid username or password.\n' +
          'remote: If you log in via your browser, you may need to create a personal access token.\n' +
          'remote: See https://docs.github.com/get-started/getting-started-with-git/about-remote-repositories for more information.\n' +
          'fatal: Authentication failed\n'
        );
        break;
      case 'GITLAB':
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('X-Gitlab-Request-Id', reqId);
        res.setHeader('WWW-Authenticate', 'Basic realm="GitLab"');
        res.status(401).end(
          'remote: HTTP Basic: Access denied\n' +
          'remote: You must use a personal access token or SSH key for Git access.\n' +
          'remote: See https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html\n' +
          'fatal: Authentication failed\n'
        );
        break;
      case 'BITBUCKET':
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('WWW-Authenticate', 'Basic realm="Bitbucket"');
        res.status(401).end(
          'remote: Invalid credentials\n' +
          'remote: You may need to generate an app password.\n' +
          'remote: See https://support.atlassian.com/bitbucket-cloud/docs/app-passwords/\n' +
          'fatal: Authentication failed\n'
        );
        break;
      default:
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('WWW-Authenticate', 'Basic realm="Git Repository"');
        res.status(401).end(
          'remote: Authentication failed\n' +
          'fatal: Authentication failed\n'
        );
    }
  }
}

class DatabaseEntryHandler implements BeaconResponseHandler {
  readonly tokenType = TokenType.DATABASE_ENTRY;

  handle(res: Response, metadata?: Record<string, string>): void {
    const provider = metadata?.provider || 'DEFAULT';

    switch (provider) {
      case 'MONGODB':
        res.setHeader('Content-Type', 'text/plain');
        res.status(401).end(
          'MongoServerError: bad auth : authentication failed\n' +
          'MongoServerError: Authentication failed.\n'
        );
        break;
      case 'POSTGRES':
        res.setHeader('Content-Type', 'text/plain');
        res.status(401).end(
          'FATAL:  password authentication failed for user "readonly"\n' +
          'connection to server at "db-replica-prod.cluster-abc123.us-east-1.rds.amazonaws.com" (10.0.1.50), port 5432 failed\n'
        );
        break;
      case 'REDIS':
        res.setHeader('Content-Type', 'text/plain');
        res.status(401).end('-ERR invalid password\n');
        break;
      default:
        res.setHeader('Content-Type', 'text/plain');
        res.status(401).end('Connection refused: authentication failed\n');
    }
  }
}

class EnvFileHandler implements BeaconResponseHandler {
  readonly tokenType = TokenType.ENV_FILE;

  handle(res: Response): void {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('X-Request-Id', generateFakeRequestId());
    res.status(403).json({
      error: 'forbidden',
      message: 'The provided credentials do not have the required permissions.',
      request_id: `req_${randomHex(16)}`,
    });
  }
}

const HANDLERS: BeaconResponseHandler[] = [
  new UrlRedirectHandler(),
  new ApiKeyHandler(),
  new GitCredentialHandler(),
  new DatabaseEntryHandler(),
  new EnvFileHandler(),
];

const HANDLER_MAP = new Map<TokenType, BeaconResponseHandler>(
  HANDLERS.map(h => [h.tokenType, h])
);

export function dispatchBeaconResponse(
  res: Response,
  tokenType: string,
  metadata?: Record<string, string>
): void {
  const handler = HANDLER_MAP.get(tokenType as TokenType);
  
  if (handler) {
    handler.handle(res, metadata);
  } else {
    res.status(404).json({ error: 'not_found' });
  }
}

export const respondWithRedirect = (res: Response, destination?: string) => 
  new UrlRedirectHandler().handle(res, destination ? { redirectUrl: destination } : undefined);