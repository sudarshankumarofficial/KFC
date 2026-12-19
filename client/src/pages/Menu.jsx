import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchCategories, fetchProducts } from '../api/catalog.js';
import { getErrorMessage } from '../api/client.js';
import { EmptyState, SkeletonCards } from '../components/Feedback.jsx';
import { Icon } from '../components/Icon.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

const SORT_OPTIONS = [
  { value: 'default', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
];

export function Menu() {
  const { categorySlug } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState('default');

  // Load categories once for the filter chips.
  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((list) => active && setCategories(list))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Wait a moment after typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Reload products whenever the category, search or sort changes.
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchProducts({
      category: categorySlug || undefined,
      search: debouncedSearch || undefined,
      sort: sort === 'default' ? undefined : sort,
    })
      .then((list) => active && setProducts(list))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [categorySlug, debouncedSearch, sort]);

  const activeCategory = categories.find((category) => category.slug === categorySlug);
  const heading = activeCategory ? activeCategory.name : 'Explore Menu';
  usePageTitle(activeCategory ? activeCategory.name : 'Menu');

  const hasFilters = Boolean(debouncedSearch) || sort !== 'default' || Boolean(categorySlug);

  function clearFilters() {
    setSearch('');
    setSort('default');
    if (categorySlug) navigate('/menu');
  }

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Freshly prepared</p>
          <h1>{heading}</h1>
        </div>
      </header>

      {/* Category chips */}
      <nav className="chip-row" aria-label="Menu categories">
        <Link to="/menu" className={`chip ${!categorySlug ? 'is-active' : ''}`}>
          All
        </Link>
        {categories.map((category) => (
          <Link
            key={category._id}
            to={`/menu/${category.slug}`}
            className={`chip ${categorySlug === category.slug ? 'is-active' : ''}`}
          >
            {category.name}
          </Link>
        ))}
      </nav>

      {/* Search + sort toolbar */}
      <div className="toolbar">
        <div className="search-field">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search burgers, buckets, deals..."
            aria-label="Search menu"
          />
        </div>
        <div className="select-field">
          <label htmlFor="sort-products" className="sr-only">
            Sort products
          </label>
          <select
            id="sort-products"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <SkeletonCards count={4} />
      ) : products.length === 0 ? (
        <EmptyState
          icon="search"
          title="No items found"
          text="Try a different search or browse another category."
          actionLabel={hasFilters ? undefined : 'View full menu'}
          actionTo={hasFilters ? undefined : '/menu'}
        />
      ) : (
        <>
          <p className="results-count" aria-live="polite">
            {products.length} {products.length === 1 ? 'item' : 'items'}
            {hasFilters && (
              <button type="button" className="link-btn" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </p>
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
