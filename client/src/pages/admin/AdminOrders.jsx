import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchAdminOrders,
  updateOrderStatusRequest,
} from '../../api/admin.js';
import { getErrorMessage } from '../../api/client.js';
import { PageLoader } from '../../components/Feedback.jsx';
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

export function AdminOrders() {
  usePageTitle('Admin Portal — Orders');
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchAdminOrders(statusFilter)
      .then((list) => active && setOrders(list))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [statusFilter]);

  async function handleStatusChange(order, nextStatus) {
    setUpdatingId(order._id);
    try {
      const updated = await updateOrderStatusRequest(order._id, nextStatus);
      setOrders((current) =>
        current.map((item) => (item._id === order._id ? { ...item, status: updated.status, statusHistory: updated.statusHistory } : item))
      );
      addToast(`${order.orderNumber} → ${getStatusLabel(nextStatus)}`);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <div>
      <div className="admin-toolbar">
        <div className="select-field">
          <label htmlFor="status-filter" className="sr-only">
            Filter by status
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {getStatusLabel(status)}
              </option>
            ))}
          </select>
        </div>
        <p className="muted-text">
          {orders.length} {orders.length === 1 ? 'order' : 'orders'}
        </p>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <PageLoader label="Loading orders..." />
      ) : orders.length === 0 ? (
        <div className="panel">
          <p className="muted-text">No orders match this filter.</p>
        </div>
      ) : (
        <div className="panel">
          <div className="table-wrap">
            <table className="table admin-orders-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Fulfillment</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const isFinal = FINAL_STATUSES.includes(order.status);
                  return (
                    <tr key={order._id}>
                      <td>
                        <Link to={`/admin/orders/${order._id}`} className="table-link">
                          {order.orderNumber}
                        </Link>
                        <span className="muted-text table-subtext">{formatDate(order.createdAt)}</span>
                      </td>
                      <td>
                        <strong>{order.user?.name || '—'}</strong>
                        <span className="muted-text table-subtext">{order.user?.email || ''}</span>
                        {order.user?.phone && (
                          <span className="muted-text table-subtext">{order.user.phone}</span>
                        )}
                      </td>
                      <td>
                        <ul className="admin-order-items">
                          {order.items.map((item) => (
                            <li key={item.product}>
                              {item.qty} × {item.name}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td>
                        <span className="pill pill--sm">
                          {order.deliveryType === 'pickup' ? 'Pickup' : 'Delivery'}
                        </span>
                        {order.deliveryType === 'pickup'
                          ? order.store && <span className="muted-text table-subtext">{order.store.name}</span>
                          : order.address && (
                              <span className="muted-text table-subtext">
                                {order.address.line1}, {order.address.city}
                                <br />
                                {order.address.phone}
                              </span>
                            )}
                      </td>
                      <td>{formatPrice(order.total)}</td>
                      <td>
                        <label htmlFor={`status-${order._id}`} className="sr-only">
                          Order status for {order.orderNumber}
                        </label>
                        <select
                          id={`status-${order._id}`}
                          className="status-select"
                          value={order.status}
                          disabled={isFinal || updatingId === order._id}
                          onChange={(event) => handleStatusChange(order, event.target.value)}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {getStatusLabel(status)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
