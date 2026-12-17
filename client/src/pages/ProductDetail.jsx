import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchProduct, fetchProducts } from '../api/catalog.js';
import { getErrorMessage } from '../api/client.js';
import { EmptyState, PageLoader, SkeletonCards } from '../components/Feedback.jsx';
import { Icon } from '../components/Icon.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { QuantityStepper } from '../components/QuantityStepper.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { useCart } from '../context/CartContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatPrice } from '../utils/format.js';

export function ProductDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageTitle(product ? product.name : 'Product');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setQty(1);

    fetchProduct(slug)
      .then(async (item) => {
        if (!active) return;
        setProduct(item);
        // Load a few suggestions from the same tag (best seller or deal).
        const list = await fetchProducts({ tag: item.isDeal ? 'deal' : 'best-seller' });
        if (active) setRelated(list.filter((entry) => entry._id !== item._id).slice(0, 4));
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container page">
        <PageLoader label="Loading item..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container page">
        <EmptyState
          icon="search"
          title="Item not found"
          text={error || 'This item may have been removed from the menu.'}
          actionLabel="Back to Menu"
          actionTo="/menu"
        />
      </div>
    );
  }

  return (
    <div className="container page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/menu">Menu</Link>
        <span>/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-detail">
        <div className="product-detail__media">
          <img src={product.image} alt={product.name} width="600" height="450" />
          {product.badge && <span className="badge badge--red">{product.badge}</span>}
        </div>

        <div className="product-detail__info">
          <div className="product-detail__tags">
            {product.categories?.map((category) => (
              <Link key={category._id} to={`/menu/${category.slug}`} className="chip chip--sm">
                {category.name}
              </Link>
            ))}
          </div>
          <h1>{product.name}</h1>
          <p className="product-detail__desc">{product.description}</p>
          <div className="product-detail__price">{formatPrice(product.price)}</div>

          <div className="product-detail__actions">
            <QuantityStepper value={qty} onChange={setQty} min={1} max={50} />
            <button
              type="button"
              className="btn btn--primary btn--lg product-detail__add"
              onClick={() => addItem(product, qty)}
            >
              <Icon name="plus" size={18} />
              Add to Bucket · {formatPrice(product.price * qty)}
            </button>
          </div>

          <ul className="product-detail__perks">
            <li>
              <Icon name="truck" size={18} /> Delivery or pickup available
            </li>
            <li>
              <Icon name="bag" size={18} /> Cash on Delivery
            </li>
            <li>
              <Icon name="clock" size={18} /> Freshly prepared to order
            </li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section">
          <SectionHeading title="You May Also Like" linkTo={product.isDeal ? '/deals' : '/menu'} />
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
