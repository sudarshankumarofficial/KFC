import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import { cancelOrderRequest, fetchOrder } from '../api/orders.js';
import { EmptyState, PageLoader } from '../components/Feedback.jsx';
import { Icon } from '../components/Icon.jsx';
import { OrderTimeline, StatusBadge } from '../components/OrderStatus.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatDate, formatPrice } from '../utils/format.js';

export function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { addToast } = useToast();
  const justPlaced = Boolean(location.state?.justPlaced);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  usePageTitle(order ? `Order ${order.orderNumber}` : 'Order');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchOrder(id)
      .then((data) => active && setOrder(data))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  async function handleCancel() {
    if (!window.confirm('Cancel this order? This cannot be undone.')) return;
    setCancelling(true);
    try {
      const updated = await cancelOrderRequest(order._id);
      setOrder((previous) => ({ ...previous, ...updated }));
      addToast('Order cancelled', 'info');
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="container page">
        <PageLoader label="Loading order..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container page">
        <EmptyState
          icon="info"
          title="Order not found"
          text={error || 'We could not find this order.'}
          actionLabel="Back to Menu"
          actionTo="/menu"
        />
      </div>
    );
  }

  return (
    <div className="container page">
      {justPlaced && (
        <div className="success-banner" role="status">
          <span className="success-banner__icon">
            <Icon name="check" size={26} />
          </span>
          <div>
            <h2>Order placed successfully!</h2>
            <p>
              Your order number is <strong>{order.orderNumber}</strong>. Pay cash when it arrives.
            </p>
          </div>
        </div>
      )}

      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Order</p>
          <h1>{order.orderNumber}</h1>
          <p className="page-header__text">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <div className="page-header__actions">
          <StatusBadge status={order.status} />
          <Link to={`/track?order=${order.orderNumber}`} className="btn btn--outline btn--sm">
            <Icon name="mapPin" size={16} /> Track Order
          </Link>
        </div>
      </header>

      <div className="order-layout">
        <div className="order-main">
          <section className="panel">
            <h2 className="panel__title">Progress</h2>
            <OrderTimeline
              status={order.status}
              deliveryType={order.deliveryType}
              history={order.statusHistory}
            />
          </section>

          <section className="panel">
            <h2 className="panel__title">Items</h2>
            <ul className="summary-items">
              {order.items.map((item) => (
                <li key={item.product} className="summary-item">
                  <img src={item.image} alt={item.name} width="52" height="52" loading="lazy" />
                  <div className="summary-item__info">
                    <span className="summary-item__name">{item.name}</span>
                    <span className="summary-item__meta">
                      {item.qty} × {formatPrice(item.price)}
                    </span>
                  </div>
                  <span className="summary-item__total">{formatPrice(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="order-side">
          <section className="panel">
            <h2 className="panel__title">Order Info</h2>
            <dl className="info-list">
              <div>
                <dt>{order.deliveryType === 'pickup' ? 'Pickup from' : 'Deliver to'}</dt>
                <dd>
                  {order.deliveryType === 'pickup' ? (
                    order.store ? (
                      <>
                        <strong>{order.store.name}</strong>
                        <br />
                        {order.store.address}, {order.store.city}
                      </>
                    ) : (
                      '—'
                    )
                  ) : order.address ? (
                    <>
                      {order.address.line1}
                      <br />
                      {order.address.city}
                      <br />
                      {order.address.phone}
                    </>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>Cash on Delivery</dd>
              </div>
              <div>
                <dt>Order number</dt>
                <dd>{order.orderNumber}</dd>
              </div>
            </dl>

            <dl className="totals">
              <div className="totals__row">
                <dt>Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="totals__row totals__row--discount">
                  <dt>Discount {order.promoCode ? `(${order.promoCode})` : ''}</dt>
                  <dd>− {formatPrice(order.discount)}</dd>
                </div>
              )}
              <div className="totals__row">
                <dt>{order.deliveryType === 'pickup' ? 'Pickup' : 'Delivery fee'}</dt>
                <dd>{order.deliveryFee === 0 ? 'Free' : formatPrice(order.deliveryFee)}</dd>
              </div>
              <div className="totals__row totals__row--total">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>

            {order.status === 'placed' && (
              <button
                type="button"
                className="btn btn--danger btn--block"
                onClick={handleCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </section>

          <Link to="/account" className="link-btn">
            <Icon name="arrowRight" size={15} className="icon-flip" /> Back to my orders
          </Link>
        </aside>
      </div>
    </div>
  );
}
