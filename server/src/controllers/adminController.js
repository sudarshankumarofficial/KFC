import { z } from 'zod';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { ALL_ORDER_STATUSES, FINAL_ORDER_STATUSES, ORDER_STATUSES } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { slugify } from '../utils/slugify.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

// ---------- Validation schemas ----------

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  slug: z.string().trim().max(120).optional(),
  description: z.string().trim().min(5, 'Description is too short').max(1000),
  price: z.number().min(0, 'Price cannot be negative'),
  image: z.string().trim().min(1, 'Image path is required'),
  categories: z.array(objectId).min(1, 'Choose at least one category'),
  isBestSeller: z.boolean().optional().default(false),
  isDeal: z.boolean().optional().default(false),
  badge: z.string().trim().max(30).optional().default(''),
  available: z.boolean().optional().default(true),
});

export const updateProductSchema = createProductSchema.partial();

export const updateOrderStatusSchema = z.object({
  status: z.enum(ALL_ORDER_STATUSES, {
    errorMap: () => ({ message: 'Invalid order status' }),
  }),
});

// ---------- Helpers ----------

/** Find a slug that isn't taken yet by appending -2, -3, ... if needed. */
async function uniqueSlug(base, excludeId = null) {
  let slug = base || 'item';
  let counter = 2;
  for (;;) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Product.exists(query);
    if (!exists) return slug;
    slug = `${base}-${counter}`;
    counter += 1;
  }
}

async function assertCategoriesExist(categoryIds) {
  const count = await Category.countDocuments({ _id: { $in: categoryIds } });
  if (count !== categoryIds.length) throw new ApiError(400, 'One or more categories were not found');
}

// ---------- Dashboard ----------

/** GET /api/admin/stats */
export const getStats = asyncHandler(async (_req, res) => {
  const [totalOrders, revenueResult, totalCustomers, totalProducts, ordersByStatus, topProducts, recentOrders] =
    await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: ORDER_STATUSES.CANCELLED } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { status: { $ne: ORDER_STATUSES.CANCELLED } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.name',
            quantity: { $sum: '$items.qty' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
          },
        },
        { $sort: { quantity: -1 } },
        { $limit: 5 },
      ]),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('user', 'name email'),
    ]);

  res.json({
    stats: {
      totalOrders,
      totalRevenue: revenueResult[0]?.total || 0,
      totalCustomers,
      totalProducts,
      ordersByStatus: ordersByStatus.map((row) => ({ status: row._id, count: row.count })),
      topProducts: topProducts.map((row) => ({
        name: row._id,
        quantity: row.quantity,
        revenue: row.revenue,
      })),
      recentOrders,
    },
  });
});

// ---------- Products ----------

/** GET /api/admin/products — includes unavailable products */
export const listAllProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find().sort({ createdAt: -1 }).populate('categories', 'name slug');
  res.json({ products });
});

/** POST /api/admin/products */
export const createProduct = asyncHandler(async (req, res) => {
  const data = req.body;
  await assertCategoriesExist(data.categories);

  const baseSlug = slugify(data.slug || data.name);
  const slug = await uniqueSlug(baseSlug);

  const product = await Product.create({ ...data, slug });
  await product.populate('categories', 'name slug');
  res.status(201).json({ product });
});

/** PUT /api/admin/products/:id */
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const data = req.body;
  if (data.categories) await assertCategoriesExist(data.categories);
  if (data.slug !== undefined) {
    data.slug = slugify(data.slug);
    const taken = await Product.exists({ slug: data.slug, _id: { $ne: product._id } });
    if (taken) throw new ApiError(409, 'That slug is already used by another product');
  }

  Object.assign(product, data);
  await product.save();
  await product.populate('categories', 'name slug');
  res.json({ product });
});

/** DELETE /api/admin/products/:id */
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ message: 'Product deleted' });
});

// ---------- Orders ----------

/** GET /api/admin/orders?status=placed */
export const listAllOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && ALL_ORDER_STATUSES.includes(status)) filter.status = status;

  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .populate('user', 'name email phone')
    .populate('store', 'name city');

  res.json({ orders });
});

/** GET /api/admin/orders/:id */
export const getOrderDetails = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('store', 'name address city phone');

  if (!order) throw new ApiError(404, 'Order not found');
  res.json({ order });
});

/** PATCH /api/admin/orders/:id/status */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  const { status } = req.body;
  if (FINAL_ORDER_STATUSES.includes(order.status) && status !== order.status) {
    throw new ApiError(400, 'This order is already finished and its status cannot be changed');
  }
  if (order.status === status) {
    return res.json({ order });
  }

  order.status = status;
  order.statusHistory.push({ status });
  await order.save();
  await order.populate('user', 'name email phone');
  await order.populate('store', 'name city');
  res.json({ order });
});
