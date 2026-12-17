import axios from 'axios';

/**
 * Single axios instance used by every API module. `withCredentials` makes
 * the browser send the httpOnly auth cookie with each request.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

/** Turn an axios error into a friendly message. */
export function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
}
