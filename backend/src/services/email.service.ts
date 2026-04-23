import { Resend } from 'resend';
import { env } from '../config/env';
import { logger } from '../utils/logger';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

class EmailService {
  private resend: Resend | null = null;
  private from: string;

  constructor() {
    this.from = env.EMAIL_FROM;
    
    if (env.RESEND_API_KEY) {
      this.resend = new Resend(env.RESEND_API_KEY);
    }
  }

  async send(options: SendEmailOptions): Promise<boolean> {
    if (!this.resend) {
      logger.warn('Email service not configured. Set RESEND_API_KEY to enable.', {
        to: options.to,
        subject: options.subject,
      });
      return false;
    }

    try {
      const result = await this.resend.emails.send({
        from: this.from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      if (result.error) {
        logger.error('Failed to send email', {
          error: result.error,
          to: options.to,
          subject: options.subject,
        });
        return false;
      }

      logger.info('Email sent', {
        messageId: result.data?.id,
        to: options.to,
        subject: options.subject,
      });
      
      return true;
    } catch (error) {
      logger.error('Email service error', { error, to: options.to, subject: options.subject });
      return false;
    }
  }

  async sendPasswordResetEmail(to: string, resetToken: string): Promise<boolean> {
    const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #09090b; color: #e4e4e7; padding: 40px 20px; }
            .container { max-width: 480px; margin: 0 auto; }
            .card { background: #18181b; border: 1px solid #27272a; border-radius: 12px; padding: 32px; }
            .logo { font-size: 24px; margin-bottom: 24px; text-align: center; }
            h1 { color: #fff; font-size: 20px; margin: 0 0 16px; }
            p { color: #a1a1aa; line-height: 1.6; margin: 0 0 24px; }
            .button { display: inline-block; background: #dc2626; color: #fff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; }
            .footer { text-align: center; color: #71717a; font-size: 12px; margin-top: 24px; }
            .token { background: #27272a; padding: 12px; border-radius: 6px; font-family: monospace; word-break: break-all; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="card">
              <div class="logo">🦹 VILLAIN</div>
              <h1>Reset your password</h1>
              <p>We received a request to reset your password. Click the button below to create a new password:</p>
              <p style="text-align: center;">
                <a href="${resetUrl}" class="button">Reset Password</a>
              </p>
              <p>Or copy and paste this link in your browser:</p>
              <div class="token">${resetUrl}</div>
              <p>This link expires in 15 minutes.</p>
              <p>If you didn't request this, you can safely ignore this email.</p>
            </div>
            <div class="footer">
              VILLAIN — Honeytoken Detection System
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `
Reset your password

We received a request to reset your password. Click the link below to create a new password:

${resetUrl}

This link expires in 15 minutes.

If you didn't request this, you can safely ignore this email.

— VILLAIN
    `.trim();

    return this.send({
      to,
      subject: 'Reset your VILLAIN password',
      html,
      text,
    });
  }

  isConfigured(): boolean {
    return this.resend !== null;
  }
}

export const emailService = new EmailService();