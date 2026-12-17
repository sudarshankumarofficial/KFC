import { useEffect, useState } from 'react';
import { fetchStores } from '../api/catalog.js';
import { getErrorMessage } from '../api/client.js';
import { EmptyState, PageLoader } from '../components/Feedback.jsx';
import { Icon } from '../components/Icon.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export function Stores() {
  usePageTitle('Find a Store');
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchStores()
      .then((list) => active && setStores(list))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Near you</p>
          <h1>Find a Store</h1>
          <p className="page-header__text">
            Pick up your order from one of our stores or visit us for dine-in.
          </p>
        </div>
      </header>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <PageLoader label="Loading stores..." />
      ) : stores.length === 0 ? (
        <EmptyState icon="store" title="No stores listed" text="Please check back soon." />
      ) : (
        <div className="store-grid">
          {stores.map((store) => (
            <article key={store._id} className="store-card panel">
              <span className="store-card__city">{store.city}</span>
              <h2>{store.name}</h2>
              <ul className="store-card__details">
                <li>
                  <Icon name="mapPin" size={17} />
                  <span>{store.address}</span>
                </li>
                <li>
                  <Icon name="phone" size={17} />
                  <a href={`tel:${store.phone}`}>{store.phone}</a>
                </li>
                <li>
                  <Icon name="clock" size={17} />
                  <span>{store.hours}</span>
                </li>
              </ul>
              {store.mapsUrl && (
                <a
                  href={store.mapsUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn--outline btn--sm"
                >
                  <Icon name="mapPin" size={16} /> Get Directions
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
