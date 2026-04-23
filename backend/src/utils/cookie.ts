import { Response, CookieOptions } from 'express';
import { env } from '../config/env';

const isProduction = env.NODE_ENV === 'production';

function parseTimeToSeconds(timeStr: string): number {
  const unit = timeStr.slice(-1);
  const value = parseInt(timeStr.slice(0, -1), 10);
  
  switch (unit) {
    case 's': return value;
    case 'm': return value * 60;
    case 'h': return value * 3600;
    case 'd': return value * 86400;
    default: return isNaN(parseInt(timeStr)) ? 3600 : parseInt(timeStr);
  }
}

const ACCESS_COOKIE_MAX_AGE = parseTimeToSeconds(env.JWT_EXPIRES_IN);
const REFRESH_COOKIE_MAX_AGE = parseTimeToSeconds(env.JWT_REFRESH_EXPIRES_IN);

export function setAccessToken(res: Response, token: string): void {
  const opts: CookieOptions = {
    httpOnly: false, 
    secure: isProduction,
    sameSite: 'lax',
    maxAge: ACCESS_COOKIE_MAX_AGE * 1000,
    path: '/',
  };
  res.cookie('accessToken', token, opts);
}

export function setRefreshToken(res: Response, token: string): void {
  const opts: CookieOptions = {
    httpOnly: true, 
    secure: isProduction,
    sameSite: 'lax',
    maxAge: REFRESH_COOKIE_MAX_AGE * 1000,
    path: '/',
  };
  res.cookie('refreshToken', token, opts);
}

export function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
  setAccessToken(res, accessToken);
  setRefreshToken(res, refreshToken);
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie('accessToken', { path: '/' });
  res.clearCookie('refreshToken', { path: '/' });
}
