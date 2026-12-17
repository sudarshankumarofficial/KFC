import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import { EmptyState } from '../components/Feedback.jsx';
import { Icon } from '../components/Icon.jsx';
import { QuantityStepper } from '../components/QuantityStepper.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatPrice } from '../utils/format.js';

export function CartPage() {
  usePageTitle('Your Bucket');
  const { user } = useAuth();
  const { addToast } = useToast();
  const {
    items,
    mode,
    setMode,
    subtotal,
    discount,
    deliveryFee,
    total,
    settings,
    promo,
    setQty,
    removeItem,
    applyPromo,
    removePromo,
  } = useCart();

  const [code, setCode] = useState('');
  const [applying, setApplying] = useState(false);
  const [promoError, setPromoError] = useState('');

  async function handleApplyPromo(event) {
    event.preventDefault();
    if (!code.trim()) {
      setPromoError('Enter a promo code first');
      return;
    }
    setPromoError('');
    setApplying(true);
    try {
      await applyPromo(code.trim());
      setCode('');
    } catch (error) {
      setPromoError(getErrorMessage(error));
    } finally {
      setApplying(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container page">
        <EmptyState
          icon="cart"
          title="Your bucket is empty"
          text="Looks like you haven't added anything yet. Let's fix that."
          actionLabel="Explore Menu"
          actionTo="/menu"
        />
      </div>
    );
  }

  const remainingForFreeDelivery = settings.freeDeliveryThreshold - (subtotal - discount);
  const checkoutPath = user ? '/checkout' : '/login?redirect=%2Fcheckout';

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Almost there</p>
          <h1>Your Bucket</h1>
        </div>
      </header>

      <div className="cart-layout">
        <div className="cart-main">
          {/* Order type */}
          <div className="panel cart-panel">
            <div className="cart-panel__head">
              <h2>How would you like your order?</h2>
              <div className="segmented" role="group" aria-label="Order type">
                <button
                  type="button"
                  className={`segmented__btn ${mode === 'delivery' ? 'is-active' : ''}`}
                  onClick={() => setMode('delivery')}
                  aria-pressed={mode === 'delivery'}
                >
                  <Icon name="truck" size={18} /> Delivery
                </button>
                <button
                  type="button"
                  className={`segmented__btn ${mode === 'pickup' ? 'is-active' : ''}`}
                  onClick={() => setMode('pickup')}
                  aria-pressed={mode === 'pickup'}
                >
                  <Icon name="bag" size={18} /> Pickup
                </button>
              </div>
            </div>

            {mode === 'delivery' && remainingForFreeDelivery > 0 && (
              <p className="cart-panel__hint">
                Add {formatPrice(remainingForFreeDelivery)} more to get free delivery.
              </p>
            )}
            {mode === 'pickup' && (
              <p className="cart-panel__hint">Pickup orders have no delivery fee — choose a store at checkout.</p>
            )}
          </div>

          {/* Items */}
          <div className="panel cart-panel">
            <ul className="cart-list">
              {items.map(({ product, qty }) => (
                <li key={product._id} className="cart-item">
                  <Link to={`/product/${product.slug}`} className="cart-item__thumb">
                    <img src={product.image} alt={product.name} width="96" height="96" loading="lazy" />
                  </Link>
                  <div className="cart-item__info">
                    <Link to={`/product/${product.slug}`} className="cart-item__name">
                      {product.name}
                    </Link>
                    <span className="cart-item__unit">{formatPrice(product.price)} each</span>
                    <div className="cart-item__controls">
                      <QuantityStepper
                        value={qty}
                        onChange={(next) => setQty(product._id, next)}
                        min={0}
                        max={50}
                        compact
                      />
                      <button
                        type="button"
                        className="link-btn link-btn--danger"
                        onClick={() => removeItem(product._id)}
                      >
                        <Icon name="trash" size={15} /> Remove
                      </button>
                    </div>
                  </div>
                  <span className="cart-item__total">{formatPrice(product.price * qty)}</span>
                </li>
              ))}
            </ul>
            <Link to="/menu" className="link-btn cart-panel__continue">
              <Icon name="arrowRight" size={15} className="icon-flip" /> Continue shopping
            </Link>
          </div>
        </div>

        {/* Summary */}
        <aside className="cart-summary">
          <div className="panel">
            <h2 className="panel__title">Order Summary</h2>

            <form className="promo-form" onSubmit={handleApplyPromo}>
              <label htmlFor="promo-code" className="field__label">
                Promo code
              </label>
              {promo ? (
                <div className="promo-applied">
                  <div>
                    <strong>{promo.code}</strong>
                    <span>{promo.description}</span>
                  </div>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={removePromo}
                    aria-label={`Remove promo ${promo.code}`}
                  >
                    <Icon name="close" size={16} />
                  </button>
                </div>
              ) : (
                <div className="promo-form__row">
                  <input
                    id="promo-code"
                    type="text"
                    value={code}
                    onChange={(event) => setCode(event.target.value.toUpperCase())}
                    placeholder="e.g. WELCOME10"
                    autoComplete="off"
                  />
                  <button type="submit" className="btn btn--outline btn--sm" disabled={applying}>
                    {applying ? 'Checking...' : 'Apply'}
                  </button>
                </div>
              )}
              {promoError && <p className="field__error">{promoError}</p>}
            </form>

            <dl className="totals">
              <div className="totals__row">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="totals__row totals__row--discount">
                  <dt>Discount ({promo?.code})</dt>
                  <dd>− {formatPrice(discount)}</dd>
                </div>
              )}
              <div className="totals__row">
                <dt>{mode === 'pickup' ? 'Pickup' : 'Delivery fee'}</dt>
                <dd>
                  {mode === 'pickup' || deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}
                </dd>
              </div>
              <div className="totals__row totals__row--total">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            <Link to={checkoutPath} className="btn btn--primary btn--block btn--lg">
              {user ? 'Proceed to Checkout' : 'Login to Checkout'}
              <Icon name="arrowRight" size={18} />
            </Link>
            <p className="cart-summary__note">
              <Icon name="bag" size={15} /> Cash on Delivery · prices confirmed at checkout
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
