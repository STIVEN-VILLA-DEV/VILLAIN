import crypto from 'crypto';
import { SECURITY } from '../constants';

const TOKEN_ID_LENGTH = 10;

const ALPHANUM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const ALPHANUM_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ALPHANUM_LOWER = 'abcdefghijklmnopqrstuvwxyz0123456789';
const HEX = '0123456789abcdef';


export function secureRandomBytes(length: number, charset = ALPHANUM): string {
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += charset[bytes[i] % charset.length];
  }
  return result;
}


export function randomHex(length: number): string {
  return crypto.randomBytes(Math.ceil(length / 2)).toString('hex').slice(0, length);
}

export function pickRandom<T>(arr: readonly T[]): T {
  const bytes = crypto.randomBytes(1);
  return arr[bytes[0] % arr.length];
}


export function generateUuid(): string {
  return crypto.randomUUID();
}


export function generateTokenId(prefix = 'vln_', length = TOKEN_ID_LENGTH): string {
  return `${prefix}${secureRandomBytes(length, ALPHANUM_LOWER)}`;
}


export function hashRefreshToken(token: string): string {
  return crypto.createHash(SECURITY.REFRESH_TOKEN_HASH_ALGO).update(token).digest('hex');
}


export function generateFakeRequestId(): string {
  return crypto.randomBytes(16).toString('hex');
}


export function generateFakeCfRay(): string {
  const cities = ['MIA', 'JFK', 'LAX', 'SCL', 'EZE', 'BOG', 'LIM', 'MEX', 'MAD', 'BCN'] as const;
  const hex = randomHex(16);
  const city = pickRandom(cities);
  return `${hex.slice(0, 16)}-${city}`;
}


export function matchesPattern(str: string, pattern: RegExp): boolean {
  return pattern.test(str);
}


export function secureCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

export function generateNumericCode(digits: number): string {
  let code = '';
  const bytes = crypto.randomBytes(digits);
  for (let i = 0; i < digits; i++) {
    code += String(bytes[i] % 10);
  }
  return code;
}