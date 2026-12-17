import mongoose from 'mongoose';

const storeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    hours: { type: String, required: true, trim: true },
    mapsUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Store = mongoose.model('Store', storeSchema);
