import mongoose from 'mongoose';
import { DISCOUNT_TYPES } from '../config/constants.js';

const promoSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '', trim: true },
    discountType: { type: String, enum: Object.values(DISCOUNT_TYPES), required: true },
    value: { type: Number, required: true, min: 0 },
    minOrder: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Promo = mongoose.model('Promo', promoSchema);
