import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminStats } from '../../api/admin.js';
import { getErrorMessage } from '../../api/client.js';
import { PageLoader } from '../../components/Feedback.jsx';
import { Icon } from '../../components/Icon.jsx';
import { StatusBadge } from '../../components/OrderStatus.jsx';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { formatDate, formatPrice } from '../../utils/format.js';

export function AdminDashboard() {
  usePageTitle('Admin Portal — Dashboard');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchAdminStats()
      .then((data) => active && setStats(data))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading dashboard..." />;
  if (error) {
    return (
      <div className="alert alert--error" role="alert">
        {error}
      </div>
    );
  }

  const cards = [
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: 'bag' },
    { label: 'Total Orders', value: stats.totalOrders, icon: 'list' },
    { label: 'Customers', value: stats.totalCustomers, icon: 'user' },
    { label: 'Products', value: stats.totalProducts, icon: 'package' },
  ];

  return (
    <div className="admin-dashboard">
      <div className="stat-grid">
        {cards.map((card) => (
          <div key={card.label} className="stat-card panel">
            <span className="stat-card__icon">
              <Icon name={card.icon} size={22} />
            </span>
            <span className="stat-card__label">{card.label}</span>
            <strong className="stat-card__value">{card.value}</strong>
          </div>
        ))}
      </div>

      <div className="admin-grid">
        <section className="panel">
          <h2 className="panel__title">Orders by Status</h2>
          {stats.ordersByStatus.length === 0 ? (
            <p className="muted-text">No orders yet.</p>
          ) : (
            <ul className="status-count-list">
              {stats.ordersByStatus.map((row) => (
                <li key={row.status}>
                  <StatusBadge status={row.status} />
                  <strong>{row.count}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <h2 className="panel__title">Top Products</h2>
          {stats.topProducts.length === 0 ? (
            <p className="muted-text">No sales yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty Sold</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topProducts.map((product) => (
                    <tr key={product.name}>
                      <td>{product.name}</td>
                      <td>{product.quantity}</td>
                      <td>{formatPrice(product.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel__title-row">
          <h2 className="panel__title">Recent Orders</h2>
          <Link to="/admin/orders" className="link-btn">
            View all
          </Link>
        </div>
        {stats.recentOrders.length === 0 ? (
          <p className="muted-text">No orders have been placed yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <Link to={`/admin/orders/${order._id}`} className="table-link">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td>{order.user?.name || '—'}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{formatPrice(order.total)}</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
