import { Link, NavLink, Outlet } from 'react-router-dom';
import { Icon } from '../../components/Icon.jsx';

/** Shell for the admin area with tabs for Dashboard / Products / Orders. */
export function AdminLayout() {
  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Management</p>
          <h1>Admin Panel</h1>
        </div>
        <Link to="/" className="btn btn--outline btn--sm">
          Back to site
        </Link>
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
