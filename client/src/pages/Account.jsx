import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  addAddressRequest,
  deleteAddressRequest,
  updateProfileRequest,
} from '../api/auth.js';
import { getErrorMessage } from '../api/client.js';
import { fetchMyOrders } from '../api/orders.js';
import { EmptyState, PageLoader } from '../components/Feedback.jsx';
import { Icon } from '../components/Icon.jsx';
import { StatusBadge } from '../components/OrderStatus.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatDate, formatPrice } from '../utils/format.js';

const EMPTY_ADDRESS = { label: 'Home', line1: '', city: '', phone: '' };

export function Account() {
  usePageTitle('My Account');
  const navigate = useNavigate();
  const { user, setUser, refreshUser, logout } = useAuth();
  const { addToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  const [profile, setProfile] = useState({ name: user.name, phone: user.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [addressError, setAddressError] = useState('');
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMyOrders()
      .then((list) => active && setOrders(list))
      .catch((error) => active && setOrdersError(getErrorMessage(error)))
      .finally(() => active && setOrdersLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveProfile(event) {
    event.preventDefault();
    if (profile.name.trim().length < 2) {
      addToast('Name must be at least 2 characters', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await updateProfileRequest({
        name: profile.name.trim(),
        phone: profile.phone.trim(),
      });
      setUser(updated);
      addToast('Profile updated');
    } catch (error) {
      addToast(getErrorMessage(error), 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAddAddress(event) {
    event.preventDefault();
    setAddressError('');
    if (address.line1.trim().length < 5) {
      setAddressError('Enter your street address');
      return;
    }
    if (address.city.trim().length < 2) {
      setAddressError('Enter your city');
      return;
    }
    if (address.phone.trim().length < 7) {
      setAddressError('Enter a valid phone number');
      return;
    }
    setSavingAddress(true);
    try {
      await addAddressRequest({
        label: address.label.trim() || 'Home',
        line1: address.line1.trim(),
        city: address.city.trim(),
        phone: address.phone.trim(),
      });
      await refreshUser();
      setAddress(EMPTY_ADDRESS);
      setShowAddressForm(false);
      addToast('Address saved');
    } catch (error) {
      setAddressError(getErrorMessage(error));
    } finally {
      setSavingAddress(false);
    }
  }

  async function handleDeleteAddress(addressId) {
    try {
      await deleteAddressRequest(addressId);
      await refreshUser();
      addToast('Address removed', 'info');
    } catch (error) {
      addToast(getErrorMessage(error), 'error');
    }
  }

  async function handleLogout() {
    try {
      await logout();
      addToast('Logged out', 'info');
      navigate('/');
    } catch (error) {
      addToast(getErrorMessage(error), 'error');
    }
  }

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Welcome back</p>
          <h1>Hi, {user.name.split(' ')[0]}</h1>
          <p className="page-header__text">{user.email}</p>
        </div>
        <div className="page-header__actions">
          {user.role === 'admin' && (
            <Link to="/admin" className="btn btn--primary btn--sm">
              <Icon name="dashboard" size={16} /> Admin Panel
            </Link>
          )}
          <button type="button" className="btn btn--outline btn--sm" onClick={handleLogout}>
            <Icon name="logout" size={16} /> Logout
          </button>
        </div>
      </header>

      <div className="account-layout">
        <div className="account-main">
          <section className="panel">
            <h2 className="panel__title">My Orders</h2>
            {ordersLoading ? (
              <PageLoader label="Loading orders..." />
            ) : ordersError ? (
              <div className="alert alert--error" role="alert">
                {ordersError}
              </div>
            ) : orders.length === 0 ? (
              <EmptyState
                icon="package"
                title="No orders yet"
                text="When you place an order, it will show up here."
                actionLabel="Order Now"
                actionTo="/menu"
              />
            ) : (
              <ul className="order-list">
                {orders.map((order) => (
                  <li key={order._id} className="order-row">
                    <div className="order-row__main">
                      <Link to={`/order/${order._id}`} className="order-row__number">
                        {order.orderNumber}
                      </Link>
                      <span className="order-row__meta">
                        {formatDate(order.createdAt)} · {order.items.length}{' '}
                        {order.items.length === 1 ? 'item' : 'items'} · {order.deliveryType}
                      </span>
                    </div>
                    <div className="order-row__side">
                      <StatusBadge status={order.status} />
                      <span className="order-row__total">{formatPrice(order.total)}</span>
                      <Link to={`/order/${order._id}`} className="link-btn">
                        Details <Icon name="arrowRight" size={14} />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="account-side">
          <section className="panel">
            <h2 className="panel__title">Profile</h2>
            <form onSubmit={handleSaveProfile} noValidate>
              <div className="field">
                <label htmlFor="profile-name">Full name</label>
                <input
                  id="profile-name"
                  type="text"
                  value={profile.name}
                  onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="profile-phone">Phone number</label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={profile.phone}
                  onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                  placeholder="03XX-XXXXXXX"
                />
              </div>
              <button type="submit" className="btn btn--primary btn--block" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="panel__title-row">
              <h2 className="panel__title">Saved Addresses</h2>
              {!showAddressForm && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => setShowAddressForm(true)}
                >
                  <Icon name="plus" size={14} /> Add
                </button>
              )}
            </div>

            {user.addresses.length === 0 && !showAddressForm ? (
              <p className="muted-text">No saved addresses yet. Add one for faster checkout.</p>
            ) : (
              <ul className="address-list">
                {user.addresses.map((item) => (
                  <li key={item._id} className="address-card">
                    <div>
                      <strong>{item.label}</strong>
                      <p>
                        {item.line1}, {item.city}
                      </p>
                      <span>{item.phone}</span>
                    </div>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => handleDeleteAddress(item._id)}
                      aria-label={`Delete ${item.label} address`}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {showAddressForm && (
              <form className="address-form" onSubmit={handleAddAddress} noValidate>
                <div className="field">
                  <label htmlFor="address-label">Label</label>
                  <input
                    id="address-label"
                    type="text"
                    value={address.label}
                    onChange={(event) => setAddress({ ...address, label: event.target.value })}
                    placeholder="Home, Office..."
                  />
                </div>
                <div className="field">
                  <label htmlFor="address-line1">Street address</label>
                  <input
                    id="address-line1"
                    type="text"
                    value={address.line1}
                    onChange={(event) => setAddress({ ...address, line1: event.target.value })}
                    placeholder="House 12, Street 5, Block A"
                  />
                </div>
                <div className="field">
                  <label htmlFor="address-city">City</label>
                  <input
                    id="address-city"
                    type="text"
                    value={address.city}
                    onChange={(event) => setAddress({ ...address, city: event.target.value })}
                    placeholder="Lahore"
                  />
                </div>
                <div className="field">
                  <label htmlFor="address-phone">Phone number</label>
                  <input
                    id="address-phone"
                    type="tel"
                    value={address.phone}
                    onChange={(event) => setAddress({ ...address, phone: event.target.value })}
                    placeholder="03XX-XXXXXXX"
                  />
                </div>
                {addressError && <p className="field__error">{addressError}</p>}
                <div className="address-form__actions">
                  <button type="submit" className="btn btn--primary btn--sm" disabled={savingAddress}>
                    {savingAddress ? 'Saving...' : 'Save Address'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => {
                      setShowAddressForm(false);
                      setAddressError('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
