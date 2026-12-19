import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { PageLoader } from './Feedback.jsx';

/**
 * Wraps every customer-facing/storefront page. Admins only get the admin
 * portal, so any attempt to open a public or customer route sends them back.
 */
export function StorefrontRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader label="Loading..." />;
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  return children;
}

/** Requires a logged-in user; otherwise sends to /login with a redirect back. */
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking your session..." />;
  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }
  return children;
}

/** Requires an admin user. Non-admins are sent to the customer home page. */
export function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking your session..." />;
  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

/** For /login and /register: already logged-in users go straight to their destination. */
export function GuestOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader label="Checking your session..." />;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/account'} replace />;
  return children;
}
