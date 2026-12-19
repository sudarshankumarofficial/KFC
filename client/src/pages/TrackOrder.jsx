import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import { trackOrderRequest } from '../api/orders.js';
import { Icon } from '../components/Icon.jsx';
import { OrderTimeline, StatusBadge } from '../components/OrderStatus.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatDate, formatPrice } from '../utils/format.js';

export function TrackOrder() {
  usePageTitle('Track Order');
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrder = searchParams.get('order') || '';

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookup = useCallback(async (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Enter your order number to track it');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await trackOrderRequest(trimmed);
      setOrder(result);
    } catch (err) {
      setOrder(null);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // If the page was opened with ?order=KFC-..., look it up automatically.
  useEffect(() => {
    if (initialOrder) lookup(initialOrder);
  }, [initialOrder, lookup]);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = orderNumber.trim().toUpperCase();
    setOrderNumber(trimmed);
    if (trimmed === initialOrder) {
      // Same value doesn't change search params, so the URL effect won't rerun.
      lookup(trimmed);
    } else {
      setSearchParams(trimmed ? { order: trimmed } : {});
    }
  }

  return (
    <div className="container page page--narrow">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Live updates</p>
          <h1>Track Your Order</h1>
          <p className="page-header__text">
            Enter the order number from your confirmation (for example KFC-2026-123456).
          </p>
        </div>
      </header>

      <form className="track-form" onSubmit={handleSubmit}>
        <div className="search-field">
          <Icon name="package" size={18} />
          <input
            type="text"
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            placeholder="KFC-2026-123456"
            aria-label="Order number"
          />
        </div>
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? 'Searching...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {order && (
        <div className="panel track-result">
          <div className="track-result__head">
            <div>
              <span className="muted-text">Order</span>
              <h2>{order.orderNumber}</h2>
              <span className="muted-text">Placed {formatDate(order.createdAt)}</span>
            </div>
            <StatusBadge status={order.status} />
          </div>

          <OrderTimeline
            status={order.status}
            deliveryType={order.deliveryType}
            history={order.statusHistory}
          />

          <div className="track-result__grid">
            <div>
              <h3>{order.deliveryType === 'pickup' ? 'Pickup Store' : 'Delivery'}</h3>
              {order.deliveryType === 'pickup' ? (
                order.store ? (
                  <p>
                    <strong>{order.store.name}</strong>
                    <br />
                    {order.store.address}, {order.store.city}
                  </p>
                ) : (
                  <p>—</p>
                )
              ) : (
                <p>Your order is being delivered to the address you provided at checkout.</p>
              )}
              <h3>Payment</h3>
              <p>Cash on Delivery</p>
            </div>
            <div>
              <h3>Items</h3>
              <ul className="track-items">
                {order.items.map((item) => (
                  <li key={item.product}>
                    <span>
                      {item.qty} × {item.name}
                    </span>
                    <span>{formatPrice(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="track-total">
                <span>Total</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="center-text muted-text">
        Signed in? See all your orders in <Link to="/account">My Account</Link>.
      </p>
    </div>
  );
}
