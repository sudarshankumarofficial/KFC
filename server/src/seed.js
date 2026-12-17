import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { env } from './config/env.js';
import { ROLES } from './config/constants.js';
import { Category } from './models/Category.js';
import { Product } from './models/Product.js';
import { Store } from './models/Store.js';
import { Promo } from './models/Promo.js';
import { Order } from './models/Order.js';
import { User } from './models/User.js';

const dataDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data');

function readData(fileName) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, fileName), 'utf8'));
}

/**
 * Replaces all collections with the demo data from `src/data/*.json`.
 * WARNING: this wipes existing users and orders too, so it's meant for
 * development / initial setup only.
 */
export async function seedDatabase() {
  await Promise.all([
    Category.deleteMany({}),
    Product.deleteMany({}),
    Store.deleteMany({}),
    Promo.deleteMany({}),
    Order.deleteMany({}),
    User.deleteMany({}),
  ]);

  const categories = await Category.insertMany(readData('categories.json'));
  const categoryIdBySlug = new Map(categories.map((category) => [category.slug, category._id]));

  // Convert category slugs in the JSON into real category ids.
  const products = readData('products.json').map(({ categorySlugs, ...product }) => ({
    ...product,
    categories: categorySlugs.map((slug) => {
      const id = categoryIdBySlug.get(slug);
      if (!id) throw new Error(`Unknown category slug in seed data: ${slug}`);
      return id;
    }),
  }));
  await Product.insertMany(products);

  await Store.insertMany(readData('stores.json'));
  await Promo.insertMany(readData('promos.json'));

  const passwordHash = await bcrypt.hash(env.admin.password, 10);
  await User.create({
    name: env.admin.name,
    email: env.admin.email.toLowerCase(),
    passwordHash,
    role: ROLES.ADMIN,
  });

  return {
    categories: categories.length,
    products: products.length,
    stores: readData('stores.json').length,
    promos: readData('promos.json').length,
    adminEmail: env.admin.email,
  };
}

// Allow running this file directly with `npm run seed`.
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const { connectDB, disconnectDB } = await import('./config/db.js');
  try {
    await connectDB();
    const summary = await seedDatabase();
    console.log('Seed complete:');
    console.log(`  Categories: ${summary.categories}`);
    console.log(`  Products:   ${summary.products}`);
    console.log(`  Stores:     ${summary.stores}`);
    console.log(`  Promos:     ${summary.promos}`);
    console.log(`  Admin:      ${summary.adminEmail} (password is ADMIN_PASSWORD in server/.env)`);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}
