import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import { NAV_LINKS } from '../config/site.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Icon } from './Icon.jsx';

/** Slide-in navigation drawer opened from the hamburger button. */
export function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { addToast } = useToast();

  async function handleLogout() {
    try {
      await logout();
      addToast('Logged out successfully', 'info');
    } catch {
      addToast('Could not log out. Please try again.', 'error');
    }
  }

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  // Render in a portal so the fixed drawer covers the whole viewport,
  // not just the header (backdrop-filter on the header creates a containing block).
  return createPortal(
    <div className="drawer-root">
      <div className="drawer-overlay" onClick={onClose} aria-hidden="true" />
      <aside className="drawer drawer--left" role="dialog" aria-modal="true" aria-label="Navigation menu">
        <div className="drawer__header">
          <Link to="/" className="header__logo" onClick={onClose}>
            <img src="/images/logo.svg" alt="KFC" />
          </Link>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close navigation menu">
            <Icon name="close" size={22} />
          </button>
        </div>

        <nav className="drawer__nav" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={onClose}
              className={({ isActive }) => `drawer__link ${isActive ? 'is-active' : ''}`}
            >
              {link.label}
              <Icon name="arrowRight" size={16} />
            </NavLink>
          ))}
        </nav>

        <div className="drawer__account">
          {user ? (
            <>
              <div className="drawer__user">
                <span className="drawer__user-avatar">
                  <Icon name="user" size={18} />
                </span>
                <div>
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
              </div>
              <Link to="/account" className="drawer__link" onClick={onClose}>
                My Account
                <Icon name="arrowRight" size={16} />
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="drawer__link" onClick={onClose}>
                  Admin Panel
                  <Icon name="arrowRight" size={16} />
                </Link>
              )}
              <button
                type="button"
                className="drawer__link drawer__link--button"
                onClick={() => {
                  onClose();
                  handleLogout();
                }}
              >
                Logout
                <Icon name="logout" size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn--primary btn--block" onClick={onClose}>
                Login
              </Link>
              <Link to="/register" className="btn btn--outline btn--block" onClick={onClose}>
                Create Account
              </Link>
            </>
          )}
        </div>
      </aside>
    </div>,
    document.body
  );
}
