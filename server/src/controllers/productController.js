import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/** Escape user input before using it inside a RegExp. */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SORT_OPTIONS = {
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  'name-asc': { name: 1 },
  'name-desc': { name: -1 },
  newest: { createdAt: -1 },
};

/**
 * GET /api/products
 * Query: category (slug), tag (best-seller | deal), search, sort
 */
export const listProducts = asyncHandler(async (req, res) => {
  const { category, tag, search, sort } = req.query;
  const filter = { available: true };

  if (category) {
    const categoryDoc = await Category.findOne({ slug: category });
    if (!categoryDoc) return res.json({ products: [] });
    filter.categories = categoryDoc._id;
  }

  if (tag === 'best-seller') filter.isBestSeller = true;
  if (tag === 'deal') filter.isDeal = true;

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  const sortBy = SORT_OPTIONS[sort] || { createdAt: 1 };

  const products = await Product.find(filter)
    .sort(sortBy)
    .populate('categories', 'name slug');

  res.json({ products });
});

/** GET /api/products/:slug */
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, available: true }).populate(
    'categories',
    'name slug'
  );
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ product });
});
