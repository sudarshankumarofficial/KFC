import { AUTH_COOKIE_NAME, ROLES } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyAuthToken } from '../utils/tokens.js';
import { User } from '../models/User.js';

/** Reads the JWT from the cookie (or Authorization header) and loads the user. */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  let token = req.cookies?.[AUTH_COOKIE_NAME];

  const header = req.headers.authorization;
  if (!token && header?.startsWith('Bearer ')) {
    token = header.slice(7);
  }

  if (!token) throw new ApiError(401, 'Please log in to continue');

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch {
    throw new ApiError(401, 'Session expired. Please log in again');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new ApiError(401, 'Account no longer exists');

  req.user = user;
  next();
});

/** Must run after requireAuth. Blocks non-admin users. */
export function requireAdmin(req, _res, next) {
  if (req.user?.role !== ROLES.ADMIN) {
    return next(new ApiError(403, 'Admin access required'));
  }
  next();
}

/** Must run after requireAuth. Blocks admins from customer-only actions. */
export function requireCustomer(req, _res, next) {
  if (req.user?.role !== ROLES.CUSTOMER) {
    return next(new ApiError(403, 'Admin accounts use the admin portal only'));
  }
  next();
}
