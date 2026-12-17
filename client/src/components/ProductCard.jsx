import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { Icon } from './Icon.jsx';

/** Menu item card used on Home, Menu and Deals pages. */
export function ProductCard({ product }) {
  const { addItem } = useCart();

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-card__media">
        <img
          src={product.image}
          alt={product.name}
          width="320"
          height="240"
          loading="lazy"
        />
        {product.badge ? (
          <span className="badge badge--red">{product.badge}</span>
        ) : product.isBestSeller ? (
          <span className="badge">Best Seller</span>
        ) : product.isDeal ? (
          <span className="badge">Deal</span>
        ) : null}
      </Link>

      <div className="product-card__body">
        <Link to={`/product/${product.slug}`} className="product-card__title-link">
          <h3>{product.name}</h3>
        </Link>
        <p className="product-card__desc">{product.description}</p>
        <div className="product-card__footer">
          <span className="price">{formatPrice(product.price)}</span>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => addItem(product)}
          >
            <Icon name="plus" size={16} />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
