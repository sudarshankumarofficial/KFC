import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    // A product can appear in more than one menu category.
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true }],
    isBestSeller: { type: Boolean, default: false },
    isDeal: { type: Boolean, default: false },
    badge: { type: String, default: '', trim: true },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text' });

export const Product = mongoose.model('Product', productSchema);
