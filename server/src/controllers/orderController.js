import { z } from 'zod';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Promo } from '../models/Promo.js';
import { Store } from '../models/Store.js';
import { env } from '../config/env.js';
import {
  DELIVERY_TYPES,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  ROLES,
} from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateOrderTotals, getPromoError } from '../utils/pricing.js';
import { generateOrderNumber } from '../utils/orderNumber.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createOrderSchema = z
  .object({
    items: z
      .array(
        z.object({
          product: objectId,
          qty: z.number().int().min(1, 'Quantity must be at least 1').max(50),
        })
      )
      .min(1, 'Your cart is empty'),
    deliveryType: z.enum(Object.values(DELIVERY_TYPES), {
      errorMap: () => ({ message: 'Choose delivery or pickup' }),
    }),
    address: z
      .object({
        line1: z.string().trim().min(5, 'Street address is too short').max(200),
        city: z.string().trim().min(2, 'City is required').max(60),
        phone: z.string().trim().min(7, 'Enter a valid phone number').max(20),
      })
      .optional()
      .nullable(),
    store: objectId.optional().nullable(),
    promoCode: z.string().trim().max(30).optional().default(''),
    paymentMethod: z.literal(PAYMENT_METHODS.COD).optional().default(PAYMENT_METHODS.COD),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryType === DELIVERY_TYPES.DELIVERY && !data.address) {
      ctx.addIssue({ code: 'custom', path: ['address'], message: 'Delivery address is required' });
    }
    if (data.deliveryType === DELIVERY_TYPES.PICKUP && !data.store) {
      ctx.addIssue({ code: 'custom', path: ['store'], message: 'Pick a pickup store' });
    }
  });

/**
 * POST /api/orders
 * Prices always come from the database — the request only sends product ids
 * and quantities, so the client can never change what an item costs.
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { items, deliveryType, address, store, promoCode, paymentMethod } = req.body;

  // Merge duplicate lines and enforce a per-product quantity cap.
  const qtyByProduct = new Map();
  for (const item of items) {
    const nextQty = (qtyByProduct.get(item.product) || 0) + item.qty;
    if (nextQty > 50) throw new ApiError(400, 'Maximum quantity per item is 50');
    qtyByProduct.set(item.product, nextQty);
  }

  const productIds = [...qtyByProduct.keys()];
  const products = await Product.find({ _id: { $in: productIds }, available: true });

  if (products.length !== productIds.length) {
    throw new ApiError(400, 'One or more items in your cart are no longer available');
  }

  const orderItems = products.map((product) => ({
    product: product._id,
    name: product.name,
    image: product.image,
    price: product.price,
    qty: qtyByProduct.get(product._id.toString()),
  }));

  // Promo validation (if a code was supplied)
  let promo = null;
  if (promoCode) {
    promo = await Promo.findOne({ code: promoCode.toUpperCase() });
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const promoError = getPromoError(promo, subtotal);
    if (promoError) throw new ApiError(400, promoError);
  }

  // Delivery vs pickup requirements
  let pickupStore = null;
  if (deliveryType === DELIVERY_TYPES.PICKUP) {
    pickupStore = await Store.findById(store);
    if (!pickupStore) throw new ApiError(400, 'Selected pickup store was not found');
  }

  const totals = calculateOrderTotals({
    items: orderItems,
    promo,
    deliveryType,
    deliveryFee: env.deliveryFee,
    freeDeliveryThreshold: env.freeDeliveryThreshold,
  });

  // Retry order number generation in the unlikely case of a collision.
  let order = null;
  for (let attempt = 0; attempt < 5 && !order; attempt += 1) {
    try {
      order = await Order.create({
        orderNumber: generateOrderNumber(),
        user: req.user._id,
        items: orderItems,
        deliveryType,
        address: deliveryType === DELIVERY_TYPES.DELIVERY ? address : null,
        store: pickupStore?._id || null,
        promoCode: promo?.code || '',
        paymentMethod,
        status: ORDER_STATUSES.PLACED,
        statusHistory: [{ status: ORDER_STATUSES.PLACED }],
        ...totals,
      });
    } catch (err) {
      if (err.code !== 11000) throw err;
    }
  }
  if (!order) throw new ApiError(500, 'Could not create order. Please try again');

  await order.populate('store', 'name address city phone');
  res.status(201).json({ order });
});

/** GET /api/orders/mine */
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate('store', 'name address city');
  res.json({ orders });
});

/** Helper: load an order and make sure the requester owns it (or is an admin). */
async function findOrderForUser(orderId, user) {
  const order = await Order.findById(orderId).populate('store', 'name address city phone');
  if (!order) throw new ApiError(404, 'Order not found');
  const isOwner = order.user.toString() === user._id.toString();
  if (!isOwner && user.role !== ROLES.ADMIN) throw new ApiError(403, 'You cannot view this order');
  return order;
}

/** GET /api/orders/:id */
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await findOrderForUser(req.params.id, req.user);
  res.json({ order });
});

/** POST /api/orders/:id/cancel — customers can cancel only newly placed orders. */
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You cannot cancel this order');
  }
  if (order.status !== ORDER_STATUSES.PLACED) {
    throw new ApiError(400, 'This order can no longer be cancelled. Please contact support');
  }

  order.status = ORDER_STATUSES.CANCELLED;
  order.statusHistory.push({ status: ORDER_STATUSES.CANCELLED });
  await order.save();
  await order.populate('store', 'name address city phone');

  res.json({ order });
});

/**
 * GET /api/orders/track/:orderNumber
 * Public order tracking — knowing the order number is enough.
 */
export const trackOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    orderNumber: req.params.orderNumber.trim().toUpperCase(),
  }).populate('store', 'name address city');
  if (!order) throw new ApiError(404, 'No order found with that order number');

  res.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      statusHistory: order.statusHistory,
      deliveryType: order.deliveryType,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      deliveryFee: order.deliveryFee,
      total: order.total,
      paymentMethod: order.paymentMethod,
      store: order.store,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    },
  });
});
