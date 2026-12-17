import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { Icon } from './Icon.jsx';
import { QuantityStepper } from './QuantityStepper.jsx';

/** Right-side cart panel that opens whenever an item is added. */
export function CartDrawer() {
  const { user } = useAuth();
  const {
    items,
    isCartOpen,
    closeCart,
    subtotal,
    discount,
    deliveryFee,
    total,
    mode,
    settings,
    setQty,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeCart();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const checkoutPath = user ? '/checkout' : '/login?redirect=%2Fcheckout';
  const amountLeftForFreeDelivery = settings.freeDeliveryThreshold - (subtotal - discount);

  // Render in a portal so the fixed drawer covers the whole viewport,
  // not just the header (backdrop-filter on the header creates a containing block).
  return createPortal(
    <div className="drawer-root">
      <div className="drawer-overlay" onClick={closeCart} aria-hidden="true" />
      <aside className="drawer drawer--right" role="dialog" aria-modal="true" aria-label="Your bucket">
        <div className="drawer__header">
          <h2 className="drawer__title">Your Bucket</h2>
          <button type="button" className="icon-btn" onClick={closeCart} aria-label="Close bucket">
            <Icon name="close" size={22} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <span className="drawer__empty-icon">
              <Icon name="cart" size={34} />
            </span>
            <h3>Your bucket is empty</h3>
            <p>Add something crispy from the menu to get started.</p>
            <Link to="/menu" className="btn btn--primary" onClick={closeCart}>
              Explore Menu
            </Link>
          </div>
        ) : (
          <>
            <ul className="cart-drawer__items">
              {items.map(({ product, qty }) => (
                <li key={product._id} className="cart-drawer__item">
                  <Link to={`/product/${product.slug}`} onClick={closeCart} className="cart-drawer__thumb">
                    <img src={product.image} alt={product.name} width="72" height="72" loading="lazy" />
                  </Link>
                  <div className="cart-drawer__info">
                    <Link to={`/product/${product.slug}`} onClick={closeCart} className="cart-drawer__name">
                      {product.name}
                    </Link>
                    <span className="cart-drawer__price">{formatPrice(product.price)}</span>
                    <div className="cart-drawer__controls">
                      <QuantityStepper value={qty} onChange={(next) => setQty(product._id, next)} min={0} max={50} compact />
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => removeItem(product._id)}
                        aria-label={`Remove ${product.name} from bucket`}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  </div>
                  <span className="cart-drawer__line-total">{formatPrice(product.price * qty)}</span>
                </li>
              ))}
            </ul>

            <div className="drawer__footer">
              {mode === 'delivery' && amountLeftForFreeDelivery > 0 && (
                <p className="cart-drawer__hint">
                  Add {formatPrice(amountLeftForFreeDelivery)} more for free delivery
                </p>
              )}
              <dl className="totals">
                <div className="totals__row">
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="totals__row totals__row--discount">
                    <dt>Discount</dt>
                    <dd>− {formatPrice(discount)}</dd>
                  </div>
                )}
                {mode === 'delivery' && (
                  <div className="totals__row">
                    <dt>Delivery</dt>
                    <dd>{deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</dd>
                  </div>
                )}
                <div className="totals__row totals__row--total">
                  <dt>Total</dt>
                  <dd>{formatPrice(total)}</dd>
                </div>
              </dl>
              <div className="drawer__actions">
                <Link to="/cart" className="btn btn--outline btn--block" onClick={closeCart}>
                  View Bucket
                </Link>
                <Link to={checkoutPath} className="btn btn--primary btn--block" onClick={closeCart}>
                  {user ? 'Checkout' : 'Login to Checkout'}
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>,
    document.body
  );
}
