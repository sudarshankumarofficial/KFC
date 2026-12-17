import { useEffect, useState } from 'react';
import { fetchProducts } from '../api/catalog.js';
import { getErrorMessage } from '../api/client.js';
import { EmptyState, SkeletonCards } from '../components/Feedback.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export function Deals() {
  usePageTitle('Deals');
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchProducts({ tag: 'deal' })
      .then((list) => active && setDeals(list))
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
          <p className="page-header__eyebrow">Limited time offers</p>
          <h1>Top Deals</h1>
          <p className="page-header__text">
            Bigger boxes and family feasts at prices that make everyone smile.
          </p>
        </div>
      </header>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <SkeletonCards count={4} />
      ) : deals.length === 0 ? (
        <EmptyState
          icon="package"
          title="No deals right now"
          text="Check back soon — or explore the full menu in the meantime."
          actionLabel="Explore Menu"
          actionTo="/menu"
        />
      ) : (
        <div className="product-grid">
          {deals.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
