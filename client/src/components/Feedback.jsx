import { Link } from 'react-router-dom';
import { Icon } from './Icon.jsx';

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="page-loader" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ icon = 'info', title, text, actionLabel, actionTo }) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon">
        <Icon name={icon} size={32} />
      </span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn--primary">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

/** Skeleton cards shown while products are loading. */
export function SkeletonCards({ count = 4 }) {
  return (
    <div className="product-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="product-card skeleton-card">
          <div className="skeleton skeleton-card__media" />
          <div className="product-card__body">
            <div className="skeleton skeleton-line skeleton-line--md" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line skeleton-line--sm" />
          </div>
        </div>
      ))}
    </div>
  );
}
