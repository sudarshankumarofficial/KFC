import { useCallback, useEffect, useState } from 'react';
import {
  deleteProductRequest,
  fetchAdminProducts,
} from '../../api/admin.js';
import { fetchCategories } from '../../api/catalog.js';
import { getErrorMessage } from '../../api/client.js';
import { PageLoader } from '../../components/Feedback.jsx';
import { Icon } from '../../components/Icon.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { formatPrice } from '../../utils/format.js';
import { ProductFormModal } from './ProductFormModal.jsx';

export function AdminProducts() {
  usePageTitle('Admin Portal — Products');
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingId, setDeletingId] = useState('');

  const loadProducts = useCallback(async () => {
    const list = await fetchAdminProducts();
    setProducts(list);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAdminProducts(), fetchCategories()])
      .then(([productList, categoryList]) => {
        if (!active) return;
        setProducts(productList);
        setCategories(categoryList);
      })
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  function openCreate() {
    setEditingProduct(null);
    setModalOpen(true);
  }

  function openEdit(product) {
    setEditingProduct(product);
    setModalOpen(true);
  }

  async function handleSaved(savedProduct) {
    setModalOpen(false);
    addToast(editingProduct ? 'Product updated' : 'Product created');
    try {
      await loadProducts();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
    return savedProduct;
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setDeletingId(product._id);
    try {
      await deleteProductRequest(product._id);
      setProducts((current) => current.filter((item) => item._id !== product._id));
      addToast('Product deleted', 'info');
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setDeletingId('');
    }
  }

  if (loading) return <PageLoader label="Loading products..." />;

  return (
    <div>
      <div className="admin-toolbar">
        <p className="muted-text">
          {products.length} {products.length === 1 ? 'product' : 'products'} in the menu
        </p>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          <Icon name="plus" size={18} /> Add Product
        </button>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      <div className="panel">
        <div className="table-wrap">
          <table className="table admin-products-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Categories</th>
                <th>Price</th>
                <th>Tags</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>
                    <div className="admin-product-cell">
                      <img src={product.image} alt="" width="48" height="48" loading="lazy" />
                      <div>
                        <strong>{product.name}</strong>
                        <span className="muted-text">/{product.slug}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    {product.categories?.map((category) => (
                      <span key={category._id} className="pill pill--sm">
                        {category.name}
                      </span>
                    ))}
                  </td>
                  <td>{formatPrice(product.price)}</td>
                  <td>
                    {product.isBestSeller && <span className="pill pill--sm">Best Seller</span>}
                    {product.isDeal && <span className="pill pill--sm">Deal</span>}
                    {!product.isBestSeller && !product.isDeal && <span className="muted-text">—</span>}
                  </td>
                  <td>
                    <span className={`status-dot ${product.available ? 'is-on' : 'is-off'}`}>
                      {product.available ? 'Available' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => openEdit(product)}
                        aria-label={`Edit ${product.name}`}
                        title="Edit"
                      >
                        <Icon name="edit" size={17} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => handleDelete(product)}
                        disabled={deletingId === product._id}
                        aria-label={`Delete ${product.name}`}
                        title="Delete"
                      >
                        <Icon name="trash" size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
