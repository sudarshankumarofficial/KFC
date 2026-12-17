import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchStores } from '../api/catalog.js';
import { getErrorMessage } from '../api/client.js';
import { createOrderRequest } from '../api/orders.js';
import { EmptyState } from '../components/Feedback.jsx';
import { Icon } from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatPrice } from '../utils/format.js';

export function Checkout() {
  usePageTitle('Checkout');
  const navigate = useNavigate();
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
    promo,
    clearCart,
  } = useCart();

  const savedAddresses = user.addresses || [];
  const [addressChoice, setAddressChoice] = useState(savedAddresses[0]?._id || 'new');
  const [form, setForm] = useState({ line1: '', city: '', phone: user.phone || '' });
  const [errors, setErrors] = useState({});

  const [stores, setStores] = useState([]);
  const [storesLoading, setStoresLoading] = useState(false);
  const [storeId, setStoreId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Load pickup stores only when pickup is selected.
  useEffect(() => {
    if (mode !== 'pickup') return undefined;
    let active = true;
    setStoresLoading(true);
    fetchStores()
      .then((list) => {
        if (!active) return;
        setStores(list);
        setStoreId((previous) => previous || list[0]?._id || '');
      })
      .catch((error) => active && addToast(getErrorMessage(error), 'error'))
      .finally(() => active && setStoresLoading(false));
    return () => {
      active = false;
    };
  }, [mode, addToast]);

  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const nextErrors = {};
    if (mode === 'delivery' && addressChoice === 'new') {
      if (form.line1.trim().length < 5) nextErrors.line1 = 'Enter your street address';
      if (form.city.trim().length < 2) nextErrors.city = 'Enter your city';
      if (form.phone.trim().length < 7) nextErrors.phone = 'Enter a valid phone number';
    }
    if (mode === 'pickup' && !storeId) {
      nextErrors.store = 'Choose a pickup store';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    // The server only needs ids, quantities and delivery details — it looks up
    // all prices itself.
    const payload = {
      items: items.map(({ product, qty }) => ({ product: product._id, qty })),
      deliveryType: mode,
      paymentMethod: 'cod',
      promoCode: promo?.code || '',
    };

    if (mode === 'delivery') {
      const saved = savedAddresses.find((address) => address._id === addressChoice);
      payload.address = saved
        ? { line1: saved.line1, city: saved.city, phone: saved.phone }
        : { line1: form.line1.trim(), city: form.city.trim(), phone: form.phone.trim() };
    } else {
      payload.store = storeId;
    }

    setSubmitting(true);
    try {
      const order = await createOrderRequest(payload);
      addToast('Order placed successfully!');
      clearCart();
      navigate(`/order/${order._id}`, { state: { justPlaced: true }, replace: true });
    } catch (error) {
      const message = getErrorMessage(error);
      setSubmitError(message);
      addToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container page">
        <EmptyState
          icon="cart"
          title="Nothing to check out"
          text="Your bucket is empty. Add some items before checking out."
          actionLabel="Explore Menu"
          actionTo="/menu"
        />
      </div>
    );
  }

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Final step</p>
          <h1>Checkout</h1>
        </div>
        <Link to="/cart" className="link-btn">
          <Icon name="arrowRight" size={15} className="icon-flip" /> Back to bucket
        </Link>
      </header>

      <form className="checkout-layout" onSubmit={handleSubmit} noValidate>
        <div className="checkout-main">
          {/* 1. Order type */}
          <section className="panel">
            <h2 className="panel__title">
              <span className="step-num">1</span> Order Type
            </h2>
            <div className="choice-grid choice-grid--2">
              <label className={`choice-card ${mode === 'delivery' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="deliveryType"
                  value="delivery"
                  checked={mode === 'delivery'}
                  onChange={() => setMode('delivery')}
                />
                <Icon name="truck" size={22} />
                <span>
                  <strong>Delivery</strong>
                  <small>To your doorstep</small>
                </span>
              </label>
              <label className={`choice-card ${mode === 'pickup' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="deliveryType"
                  value="pickup"
                  checked={mode === 'pickup'}
                  onChange={() => setMode('pickup')}
                />
                <Icon name="bag" size={22} />
                <span>
                  <strong>Pickup</strong>
                  <small>No delivery fee</small>
                </span>
              </label>
            </div>
          </section>

          {/* 2. Address or store */}
          <section className="panel">
            <h2 className="panel__title">
              <span className="step-num">2</span>
              {mode === 'delivery' ? 'Delivery Address' : 'Pickup Store'}
            </h2>

            {mode === 'delivery' ? (
              <>
                {savedAddresses.length > 0 && (
                  <div className="saved-addresses">
                    {savedAddresses.map((address) => (
                      <label
                        key={address._id}
                        className={`choice-card choice-card--address ${addressChoice === address._id ? 'is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="addressChoice"
                          value={address._id}
                          checked={addressChoice === address._id}
                          onChange={() => setAddressChoice(address._id)}
                        />
                        <span>
                          <strong>{address.label}</strong>
                          <small>
                            {address.line1}, {address.city} · {address.phone}
                          </small>
                        </span>
                      </label>
                    ))}
                    <label
                      className={`choice-card choice-card--address ${addressChoice === 'new' ? 'is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="addressChoice"
                        value="new"
                        checked={addressChoice === 'new'}
                        onChange={() => setAddressChoice('new')}
                      />
                      <span>
                        <strong>Use a new address</strong>
                        <small>Enter a different delivery location</small>
                      </span>
                    </label>
                  </div>
                )}

                {(savedAddresses.length === 0 || addressChoice === 'new') && (
                  <div className="form-grid">
                    <div className="field field--full">
                      <label htmlFor="line1">Street address</label>
                      <input
                        id="line1"
                        type="text"
                        value={form.line1}
                        onChange={(event) => updateField('line1', event.target.value)}
                        placeholder="House 12, Street 5, Block A"
                        autoComplete="street-address"
                        aria-invalid={Boolean(errors.line1)}
                      />
                      {errors.line1 && <p className="field__error">{errors.line1}</p>}
                    </div>
                    <div className="field">
                      <label htmlFor="city">City</label>
                      <input
                        id="city"
                        type="text"
                        value={form.city}
                        onChange={(event) => updateField('city', event.target.value)}
                        placeholder="Lahore"
                        autoComplete="address-level2"
                        aria-invalid={Boolean(errors.city)}
                      />
                      {errors.city && <p className="field__error">{errors.city}</p>}
                    </div>
                    <div className="field">
                      <label htmlFor="phone">Phone number</label>
                      <input
                        id="phone"
                        type="tel"
                        value={form.phone}
                        onChange={(event) => updateField('phone', event.target.value)}
                        placeholder="03XX-XXXXXXX"
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.phone)}
                      />
                      {errors.phone && <p className="field__error">{errors.phone}</p>}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {storesLoading ? (
                  <p className="muted-text">Loading stores...</p>
                ) : (
                  <div className="choice-grid">
                    {stores.map((store) => (
                      <label
                        key={store._id}
                        className={`choice-card choice-card--address ${storeId === store._id ? 'is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="store"
                          value={store._id}
                          checked={storeId === store._id}
                          onChange={() => {
                            setStoreId(store._id);
                            setErrors((previous) => ({ ...previous, store: '' }));
                          }}
                        />
                        <span>
                          <strong>{store.name}</strong>
                          <small>
                            {store.address}, {store.city}
                          </small>
                          <small>Open {store.hours} · {store.phone}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                )}
                {errors.store && <p className="field__error">{errors.store}</p>}
              </>
            )}
          </section>

          {/* 3. Payment */}
          <section className="panel">
            <h2 className="panel__title">
              <span className="step-num">3</span> Payment
            </h2>
            <div className="choice-card is-selected choice-card--static">
              <Icon name="bag" size={22} />
              <span>
                <strong>Cash on Delivery (COD)</strong>
                <small>Pay in cash when your order arrives. No card needed.</small>
              </span>
            </div>
          </section>
        </div>

        {/* Order summary */}
        <aside className="checkout-summary">
          <div className="panel">
            <h2 className="panel__title">Your Order</h2>
            <ul className="summary-items">
              {items.map(({ product, qty }) => (
                <li key={product._id} className="summary-item">
                  <img src={product.image} alt={product.name} width="52" height="52" loading="lazy" />
                  <div className="summary-item__info">
                    <span className="summary-item__name">{product.name}</span>
                    <span className="summary-item__meta">
                      {qty} × {formatPrice(product.price)}
                    </span>
                  </div>
                  <span className="summary-item__total">{formatPrice(product.price * qty)}</span>
                </li>
              ))}
            </ul>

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
                <dd>{mode === 'pickup' || deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</dd>
              </div>
              <div className="totals__row totals__row--total">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            {submitError && (
              <div className="alert alert--error" role="alert">
                {submitError}
              </div>
            )}

            <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={submitting}>
              {submitting ? 'Placing order...' : `Place Order · ${formatPrice(total)}`}
            </button>
            <p className="cart-summary__note">
              <Icon name="info" size={15} /> Final prices are recalculated securely on the server.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
