import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

/** Shell for the admin portal with tabs for Dashboard / Products / Orders. */
export function AdminLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      addToast('Logged out successfully', 'info');
      navigate('/login', { replace: true });
    } catch {
      addToast('Could not log out. Please try again.', 'error');
      setLoggingOut(false);
    }
  }

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">KFC Management</p>
          <h1>Admin Portal</h1>
          {user && (
            <p className="page-header__text">
              {user.name} · {user.email}
            </p>
          )}
        </div>
        <button
          type="button"
          className="btn btn--outline btn--sm"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          <Icon name="logout" size={16} /> {loggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </header>

      <nav className="admin-tabs" aria-label="Admin sections">
        <NavLink
          to="/admin"
          end
          className={({ isActive }) => `admin-tab ${isActive ? 'is-active' : ''}`}
        >
          <Icon name="dashboard" size={18} /> Dashboard
        </NavLink>
        <NavLink
          to="/admin/products"
          className={({ isActive }) => `admin-tab ${isActive ? 'is-active' : ''}`}
        >
          <Icon name="package" size={18} /> Products
        </NavLink>
        <NavLink
          to="/admin/orders"
          className={({ isActive }) => `admin-tab ${isActive ? 'is-active' : ''}`}
        >
          <Icon name="list" size={18} /> Orders
        </NavLink>
      </nav>

      <Outlet />
    </div>
  );
}
