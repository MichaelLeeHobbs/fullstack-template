// ===========================================
// JWT Utilities
// ===========================================

import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';

export interface JwtPayload {
  userId: string;
  sessionId?: string;
  type: 'access' | 'refresh';
}

export function signAccessToken(payload: Omit<JwtPayload, 'type'>): string {
  return jwt.sign({ ...payload, type: 'access' }, config.JWT_SECRET, {
    expiresIn: config.JWT_ACCESS_EXPIRES_IN,
  });
}

export function signRefreshToken(payload: Omit<JwtPayload, 'type'>): string {
  // sessions.refresh_token is unique; without a jwtid, two refreshes for one user in the
  // same second sign identical tokens and the second insert fails.
  return jwt.sign({ ...payload, type: 'refresh' }, config.JWT_SECRET, {
    expiresIn: config.JWT_REFRESH_EXPIRES_IN,
    jwtid: randomUUID(),
  });
}

export function verifyAccessToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayload;
  if (decoded.type !== 'access') {
    throw new Error('Invalid token type: expected access token');
  }
  return decoded;
}

export function verifyRefreshToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayload;
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid token type: expected refresh token');
  }
  return decoded;
}

// ===========================================
// MFA Temp Token (short-lived, 5 minutes)
// ===========================================

export interface MfaTempPayload {
  userId: string;
  purpose: 'mfa';
}

export function signMfaTempToken(payload: MfaTempPayload): string {
  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: '5m',
  });
}

export function verifyMfaTempToken(token: string): MfaTempPayload {
  const decoded = jwt.verify(token, config.JWT_SECRET) as MfaTempPayload;
  if (decoded.purpose !== 'mfa') {
    throw new Error('Invalid MFA token');
  }
  return decoded;
}

// ===========================================
// SSO State Token (short-lived, 10 minutes)
// ===========================================

export interface SsoStatePayload {
  providerSlug: string;
  nonce: string;
  purpose: 'sso';
  returnUrl?: string;
}

export function signSsoStateToken(payload: SsoStatePayload): string {
  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: '10m',
  });
}

export function verifySsoStateToken(token: string): SsoStatePayload {
  const decoded = jwt.verify(token, config.JWT_SECRET) as SsoStatePayload;
  if (decoded.purpose !== 'sso') {
    throw new Error('Invalid SSO state token');
  }
  return decoded;
}

