import jwt from 'jsonwebtoken';
import { env, isProduction } from '../config/env.js';
import { AUTH_COOKIE_MAX_AGE_MS, AUTH_COOKIE_NAME } from '../config/constants.js';

/** Signs a JWT for a user id. */
export function signAuthToken(userId) {
  return jwt.sign({ sub: userId.toString() }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

/** Verifies a JWT and returns its payload (throws if invalid/expired). */
export function verifyAuthToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

/** Stores the token in an httpOnly cookie so JavaScript cannot read it. */
function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: env.cookieSameSite,
    secure: isProduction,
  };
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...cookieOptions(),
    maxAge: AUTH_COOKIE_MAX_AGE_MS,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, cookieOptions());
}
