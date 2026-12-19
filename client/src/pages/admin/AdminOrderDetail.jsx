import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchAdminOrder, updateOrderStatusRequest } from '../../api/admin.js';
import { getErrorMessage } from '../../api/client.js';
import { EmptyState, PageLoader } from '../../components/Feedback.jsx';
import { Icon } from '../../components/Icon.jsx';
import { OrderTimeline, StatusBadge } from '../../components/OrderStatus.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import {
  FINAL_STATUSES,
  ORDER_STATUS_LABELS,
  formatDate,
  formatPrice,
  getStatusLabel,
} from '../../utils/format.js';

const STATUS_OPTIONS = Object.keys(ORDER_STATUS_LABELS);

export function AdminOrderDetail() {
  const { id } = useParams();
  const { addToast } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  usePageTitle(order ? `Admin Portal — ${order.orderNumber}` : 'Admin Portal — Order');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchAdminOrder(id)
      .then((data) => active && setOrder(data))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  async function handleStatusChange(nextStatus) {
    setUpdating(true);
    try {
      const updated = await updateOrderStatusRequest(order._id, nextStatus);
      setOrder((current) => ({
        ...current,
        status: updated.status,
        statusHistory: updated.statusHistory,
      }));
      addToast(`${order.orderNumber} → ${getStatusLabel(nextStatus)}`);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setUpdating(false);
    }
  }

  if (loading) return <PageLoader label="Loading order..." />;

  if (error || !order) {
    return (
      <EmptyState
        icon="info"
        title="Order not found"
        text={error || 'We could not find this order.'}
        actionLabel="Back to Orders"
        actionTo="/admin/orders"
      />
    );
  }

  const isFinal = FINAL_STATUSES.includes(order.status);

  return (
    <div>
      <div className="admin-toolbar">
        <Link to="/admin/orders" className="link-btn">
          <Icon name="arrowRight" size={15} className="icon-flip" /> Back to Orders
        </Link>
        <div className="status-control">
          <label htmlFor="order-status" className="sr-only">
            Order status
          </label>
          <select
            id="order-status"
            className="status-select"
            value={order.status}
            disabled={isFinal || updating}
            onChange={(event) => handleStatusChange(event.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {getStatusLabel(status)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Order</p>
          <h1>{order.orderNumber}</h1>
          <p className="page-header__text">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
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
            <h2 className="panel__title">Customer</h2>
            <dl className="info-list">
              <div>
                <dt>Name</dt>
                <dd>{order.user?.name || '—'}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{order.user?.email || '—'}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{order.user?.phone || '—'}</dd>
              </div>
            </dl>
          </section>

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
                <dt>Fulfillment</dt>
                <dd>{order.deliveryType === 'pickup' ? 'Pickup' : 'Delivery'}</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>Cash on Delivery</dd>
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
          </section>
        </aside>
      </div>
    </div>
  );
}
