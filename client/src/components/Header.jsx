import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { CartDrawer } from './CartDrawer.jsx';
import { Icon } from './Icon.jsx';
import { Sidebar } from './Sidebar.jsx';

/** Sticky top bar: menu button, logo, delivery/pickup toggle, bucket, login. */
export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { mode, setMode, cartCount, openCart } = useCart();
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      addToast('Logged out successfully', 'info');
      navigate('/');
    } catch {
      addToast('Could not log out. Please try again.', 'error');
    }
  }

  return (
    <header className="site-header">
      <div className="container header__inner">
        <div className="header__left">
          <button
            type="button"
            className="icon-btn header__menu-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
          >
            <Icon name="menu" size={24} />
          </button>

          <Link to="/" className="header__logo" aria-label="KFC home">
            <img src="/images/logo.svg" alt="KFC" width="86" height="36" />
          </Link>

          <div className="order-toggle" role="group" aria-label="Choose delivery or pickup">
            <button
              type="button"
              className={`order-toggle__btn ${mode === 'delivery' ? 'is-active' : ''}`}
              aria-pressed={mode === 'delivery'}
              onClick={() => setMode('delivery')}
            >
              <Icon name="truck" size={18} />
              <span>Delivery</span>
            </button>
            <button
              type="button"
              className={`order-toggle__btn ${mode === 'pickup' ? 'is-active' : ''}`}
              aria-pressed={mode === 'pickup'}
              onClick={() => setMode('pickup')}
            >
              <Icon name="bag" size={18} />
              <span>Pickup</span>
            </button>
          </div>
        </div>

        <div className="header__right">
          <button
            type="button"
            className="icon-btn cart-btn"
            onClick={openCart}
            aria-label={`Open bucket, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
          >
            <Icon name="cart" size={24} />
            {cartCount > 0 && <span className="cart-btn__count">{cartCount}</span>}
          </button>

          {user ? (
            <div className="header__account">
              <Link to="/account" className="header__account-link">
                <Icon name="user" size={18} />
                <span className="header__account-name">{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                className="icon-btn header__logout"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
              >
                <Icon name="logout" size={20} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn--primary btn--sm">
              Login
            </Link>
          )}
        </div>
      </div>

      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <CartDrawer />
    </header>
  );
}
