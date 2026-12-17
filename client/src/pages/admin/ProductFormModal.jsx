import { useEffect, useState } from 'react';
import { createProductRequest, updateProductRequest } from '../../api/admin.js';
import { getErrorMessage } from '../../api/client.js';
import { Icon } from '../../components/Icon.jsx';

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  price: '',
  image: '',
  categories: [],
  isBestSeller: false,
  isDeal: false,
  badge: '',
  available: true,
};

/**
 * Modal form for creating or editing a product.
 * `product` is null for "create" or an existing product object for "edit".
 */
export function ProductFormModal({ product, categories, onClose, onSaved }) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Fill the form when editing.
  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        slug: product.slug || '',
        description: product.description || '',
        price: String(product.price ?? ''),
        image: product.image || '',
        categories: (product.categories || []).map((category) =>
          typeof category === 'string' ? category : category._id
        ),
        isBestSeller: Boolean(product.isBestSeller),
        isDeal: Boolean(product.isDeal),
        badge: product.badge || '',
        available: product.available !== false,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [product]);

  // Close on Escape.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function toggleCategory(categoryId) {
    setForm((previous) => ({
      ...previous,
      categories: previous.categories.includes(categoryId)
        ? previous.categories.filter((id) => id !== categoryId)
        : [...previous.categories, categoryId],
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const price = Number(form.price);
    if (form.name.trim().length < 2) return setError('Name must be at least 2 characters');
    if (form.description.trim().length < 5) return setError('Description is too short');
    if (form.price === '' || Number.isNaN(price) || price < 0) return setError('Enter a valid price');
    if (!form.image.trim()) return setError('Enter an image path');
    if (form.categories.length === 0) return setError('Choose at least one category');

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      image: form.image.trim(),
      categories: form.categories,
      isBestSeller: form.isBestSeller,
      isDeal: form.isDeal,
      badge: form.badge.trim(),
      available: form.available,
    };
    if (form.slug.trim()) payload.slug = form.slug.trim();

    setSaving(true);
    try {
      const saved = isEdit
        ? await updateProductRequest(product._id, payload)
        : await createProductRequest(payload);
      onSaved(saved);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-root">
      <div className="modal-overlay" onClick={onClose} aria-hidden="true" />
      <div className="modal" role="dialog" aria-modal="true" aria-label={isEdit ? 'Edit product' : 'Add product'}>
        <div className="modal__header">
          <h2>{isEdit ? 'Edit Product' : 'Add Product'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <Icon name="close" size={20} />
          </button>
        </div>

        <form className="modal__body" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          )}

          <div className="form-grid">
            <div className="field">
              <label htmlFor="product-name">Name</label>
              <input
                id="product-name"
                type="text"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="product-slug">Slug (optional)</label>
              <input
                id="product-slug"
                type="text"
                value={form.slug}
                onChange={(event) => updateField('slug', event.target.value)}
                placeholder="Auto-generated from name"
              />
            </div>
            <div className="field">
              <label htmlFor="product-price">Price (Rs)</label>
              <input
                id="product-price"
                type="number"
                min="0"
                step="1"
                value={form.price}
                onChange={(event) => updateField('price', event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="product-badge">Badge (optional)</label>
              <input
                id="product-badge"
                type="text"
                value={form.badge}
                onChange={(event) => updateField('badge', event.target.value)}
                placeholder="e.g. Best Seller"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="product-description">Description</label>
            <textarea
              id="product-description"
              rows="3"
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="product-image">Image path</label>
            <input
              id="product-image"
              type="text"
              value={form.image}
              onChange={(event) => updateField('image', event.target.value)}
              placeholder="/images/products/krunch-burger.png"
            />
            <p className="field__hint">Path inside client/public, e.g. /images/products/krunch-burger.png</p>
            {form.image && (
              <img src={form.image} alt="Preview" className="product-form__preview" width="80" height="80" />
            )}
          </div>

          <fieldset className="field">
            <legend className="field__label">Categories</legend>
            <div className="checkbox-grid">
              {categories.map((category) => (
                <label key={category._id} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={form.categories.includes(category._id)}
                    onChange={() => toggleCategory(category._id)}
                  />
                  <span>{category.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="checkbox-row">
            <label className="checkbox-item">
              <input
                type="checkbox"
                checked={form.isBestSeller}
                onChange={(event) => updateField('isBestSeller', event.target.checked)}
              />
              <span>Show in Best Sellers</span>
            </label>
            <label className="checkbox-item">
              <input
                type="checkbox"
                checked={form.isDeal}
                onChange={(event) => updateField('isDeal', event.target.checked)}
              />
              <span>Show in Top Deals</span>
            </label>
            <label className="checkbox-item">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(event) => updateField('available', event.target.checked)}
              />
              <span>Available to order</span>
            </label>
          </div>

          <div className="modal__footer">
            <button type="button" className="btn btn--outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
