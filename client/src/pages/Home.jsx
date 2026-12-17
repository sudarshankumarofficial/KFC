import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCategories, fetchProducts } from '../api/catalog.js';
import { getErrorMessage } from '../api/client.js';
import { EmptyState, SkeletonCards } from '../components/Feedback.jsx';
import { Icon } from '../components/Icon.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { HERO, PROMO_BANNERS } from '../config/site.js';
import { useCart } from '../context/CartContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatPrice } from '../utils/format.js';

export function Home() {
  usePageTitle('');
  const { settings } = useCart();
  const [categories, setCategories] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchCategories(),
      fetchProducts({ tag: 'best-seller' }),
      fetchProducts({ tag: 'deal' }),
    ])
      .then(([categoryList, bestList, dealList]) => {
        if (!active) return;
        setCategories(categoryList);
        setBestSellers(bestList);
        setDeals(dealList);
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
  }, []);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero" style={{ backgroundImage: `url(${HERO.image})` }}>
        <div className="hero__overlay" />
        <div className="container hero__content">
          <span className="hero__eyebrow">
            <span className="hero__eyebrow-dot" />
            {HERO.eyebrow}
          </span>
          <h1>{HERO.title}</h1>
          <p>{HERO.subtitle}</p>
          <div className="hero__actions">
            <Link to={HERO.primaryCta.to} className="btn btn--primary btn--lg">
              {HERO.primaryCta.label}
              <Icon name="arrowRight" size={18} />
            </Link>
            <Link to={HERO.secondaryCta.to} className="btn btn--outline btn--lg">
              {HERO.secondaryCta.label}
            </Link>
          </div>
          <ul className="hero__perks">
            <li>
              <Icon name="truck" size={18} />
              Delivery &amp; Pickup
            </li>
            <li>
              <Icon name="check" size={18} />
              Free delivery over {formatPrice(settings.freeDeliveryThreshold)}
            </li>
            <li>
              <Icon name="clock" size={18} />
              Open late, every day
            </li>
          </ul>
        </div>
      </section>

      <div className="container">
        {error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        {/* Explore menu categories */}
        <section className="section">
          <SectionHeading title="Explore Menu" subtitle="Pick a category to find your craving" linkTo="/menu" />
          {loading ? (
            <div className="category-row" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="category-card skeleton-card">
                  <div className="skeleton category-card__media" />
                  <div className="skeleton skeleton-line skeleton-line--sm" />
                </div>
              ))}
            </div>
          ) : (
            <div className="category-row">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/menu/${category.slug}`}
                  className="category-card"
                >
                  <div className="category-card__media">
                    <img
                      src={category.image}
                      alt={category.name}
                      width="200"
                      height="160"
                      loading="lazy"
                    />
                  </div>
                  <span className="category-card__name">{category.name}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Best sellers */}
        <section className="section">
          <SectionHeading
            title="Best Sellers"
            subtitle="The crowd favourites, hot and crispy"
            linkTo="/menu"
            linkLabel="Full menu"
          />
          {loading ? (
            <SkeletonCards count={4} />
          ) : bestSellers.length === 0 ? (
            <EmptyState icon="package" title="No best sellers yet" text="Check back soon." />
          ) : (
            <div className="product-grid">
              {bestSellers.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* Top deals */}
        <section className="section">
          <SectionHeading
            title="Top Deals"
            subtitle="Bigger boxes, better value"
            linkTo="/deals"
            linkLabel="All deals"
          />
          {loading ? (
            <SkeletonCards count={4} />
          ) : deals.length === 0 ? (
            <EmptyState icon="package" title="No deals right now" text="Check back soon for new offers." />
          ) : (
            <div className="product-grid">
              {deals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* Promo banners */}
        <section className="promo-row" aria-label="Promotions">
          {PROMO_BANNERS.map((banner) => (
            <article key={banner.title} className={`promo-banner promo-banner--${banner.tone}`}>
              <div className="promo-banner__content">
                <h3>{banner.title}</h3>
                <p>{banner.text}</p>
                <Link to={banner.cta.to} className="btn btn--light btn--sm">
                  {banner.cta.label}
                  <Icon name="arrowRight" size={16} />
                </Link>
              </div>
              <img
                src={banner.image}
                alt=""
                width="220"
                height="180"
                loading="lazy"
                className="promo-banner__img"
              />
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
