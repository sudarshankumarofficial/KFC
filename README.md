# KFC Website — Full-Stack MERN Ordering App

A fully responsive, full-stack food ordering website inspired by KFC Pakistan.
Built as an educational project with **React (Vite)**, **Express**, **MongoDB**, and **Node.js**.

> **Disclaimer:** This is an educational portfolio project. It is not affiliated with,
> endorsed by, or connected to Yum! Brands or KFC. Product names and images belong to
> their respective owners and are used here only to demonstrate web development skills.

---

## Features

### Customer
- Responsive landing page with hero, menu categories, best sellers, deals and promo banners
- Explore menu with category filters, live search and sorting
- Product detail pages with quantity selection
- Persistent cart ("bucket") saved in `localStorage`, slide-in cart drawer
- Delivery / pickup toggle (affects delivery fee)
- Promo codes (`WELCOME10`, `FLAT200` seeded by default)
- Register / login with secure `httpOnly` cookie sessions
- Checkout with saved or new addresses (delivery) or store selection (pickup)
- Cash on Delivery orders with server-side price calculation
- Order confirmation page, order history, cancel newly placed orders
- Public order tracking by order number with a status timeline
- Deals page, store locator, about page and contact page

### Admin (`admin` role only)
- Logging in as an admin lands on the admin panel; customer shopping, checkout and profile actions are restricted to customer accounts
- Dashboard with revenue, orders, customers, products, top items and recent orders
- Product management: create, edit, delete, toggle availability, tags and categories
- Order management: filter by status and update order status through the fulfilment flow

### Engineering
- `server/` and `client/` are independent apps in one repository
- All business rules live in `server/src/config/` and `server/src/utils/pricing.js`
- Menu data lives in `server/src/data/*.json`, not typed into components
- Frontend calls the API through modules in `client/src/api/`, never raw `fetch`
- Theme tokens in `client/src/styles/tokens.css`
- Auth: bcrypt password hashing + JWT in an `httpOnly` cookie
- Validation with Zod, security headers with Helmet, rate limiting on auth routes
- No paid services required: local dev works with an in-memory MongoDB automatically

---

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios, custom CSS |
| Backend | Node.js, Express, Mongoose, Zod, JWT, bcryptjs |
| Database | MongoDB (Atlas / local / in-memory for development) |
| Tooling | concurrently, dotenv, Prettier, EditorConfig |

---

## Project Structure

```text
KFC-Website/
├── api/
│   └── index.js                 # Vercel serverless entry point (wraps the Express app)
├── client/                      # React + Vite frontend
│   ├── public/
│   │   ├── images/              # Local logos, categories, products, hero
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/                 # Axios instance + one module per resource
│   │   ├── components/          # Header, Sidebar, CartDrawer, Footer, ProductCard...
│   │   ├── config/site.js       # Nav links, hero copy, promo banners, contact info
│   │   ├── context/             # AuthContext, CartContext, ToastContext
│   │   ├── hooks/               # usePageTitle
│   │   ├── pages/               # Route pages + pages/admin/
│   │   ├── styles/              # tokens, base, layout, components, pages CSS
│   │   ├── utils/format.js      # Price/date/status formatting helpers
│   │   ├── App.jsx              # All routes
│   │   └── main.jsx             # Entry point + providers
│   ├── .env.example
│   ├── index.html
│   └── vite.config.js           # Dev proxy /api -> http://localhost:5000
│
├── server/                      # Express + Mongoose API
│   ├── src/
│   │   ├── config/              # env.js, constants.js, db.js
│   │   ├── controllers/         # auth, product, catalog, order, admin
│   │   ├── data/                # categories.json, products.json, stores.json, promos.json
│   │   ├── middleware/          # auth, validate, errorHandler
│   │   ├── models/              # User, Product, Category, Store, Promo, Order
│   │   ├── routes/              # Express routers
│   │   ├── utils/               # pricing, tokens, orderNumber, slugify, ApiError...
│   │   ├── app.js               # Express app setup
│   │   ├── bootstrap.js         # Shared connect + auto-seed step
│   │   ├── seed.js              # Demo data seeder
│   │   └── server.js            # Local entry point (connect DB -> seed if empty -> listen)
│   ├── .env.example
│   └── package.json
│
├── .editorconfig
├── .gitignore
├── .prettierrc.json
├── package.json                 # Root scripts + API dependencies for Vercel
├── vercel.json                  # Vercel build + routing (SPA + /api function)
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js 18+ (tested on Node 26) and npm
- MongoDB (optional): the default `MONGO_URI=memory` uses an in-memory database for local
  demos. Use [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier) or a local MongoDB
  install if you want data to persist.

### 1. Install dependencies

Install the root, server and client dependencies:

```bash
# from the project root
npm run install:all   # runs npm install in root, server/ and client/
```

### 2. Configure environment variables

Copy the example files and adjust if needed:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env   # optional
```

**`server/.env`**

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | API port | `5000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `CLIENT_URL` | Frontend URL used for CORS | `http://localhost:5173` |
| `MONGO_URI` | MongoDB connection string, or `memory` for an in-memory DB | `memory` |
| `JWT_SECRET` | Long random string used to sign sessions | dev fallback |
| `JWT_EXPIRES_IN` | Session lifetime | `7d` |
| `COOKIE_SAME_SITE` | `lax` locally; `none` if client/API are on different sites | `lax` |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Default admin seeded by the seeder | see example |
| `DELIVERY_FEE` | Delivery fee in PKR | `150` |
| `FREE_DELIVERY_THRESHOLD` | Order subtotal for free delivery in PKR | `1500` |

**`client/.env`** (optional)

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_URL` | API base URL | `/api` (proxied to port 5000 in dev) |

> Never commit `.env` — it is listed in `.gitignore`. Only `.env.example` is tracked.

### 3. Run the app

```bash
# from the project root — starts API (5000) + client (5173) together
npm run dev
```

Open **http://localhost:5173**.

- With `MONGO_URI=memory`, the database starts empty and is **auto-seeded** on first run.
  Data resets every time the server restarts.
- With a real MongoDB/Atlas URI, run `npm run seed` once to create the demo menu,
  stores, promos and the admin user. (The server also auto-seeds if it finds an empty DB.)

### Default demo credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | value of `ADMIN_EMAIL` (default `admin@kfc.local`) | value of `ADMIN_PASSWORD` (default `Admin@12345`) |
| Customer | Register a new account on `/register` | — |

**Promo codes:** `WELCOME10` (10% off over Rs 1,000), `FLAT200` (Rs 200 off over Rs 1,500).

> On Windows PowerShell, if `npm` is blocked by the script execution policy, either run
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or use `npm.cmd` instead of `npm`.

---

## Available Scripts

| Command (from root) | What it does |
| --- | --- |
| `npm run install:all` | Installs root, server and client dependencies |
| `npm run dev` | Runs API + client in watch mode |
| `npm run dev:server` | Runs only the API (`node --watch`) |
| `npm run dev:client` | Runs only the Vite dev server |
| `npm run seed` | Resets and seeds the database using `server/src/data/*.json` |
| `npm run build` | Builds the client for production into `client/dist` |
| `npm start` | Starts the API in production mode |

---

## API Overview

Base URL: `/api`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Health check |
| GET | `/config` | Public | Delivery fee, free-delivery threshold, payment methods |
| POST | `/auth/register` | Public | Create a customer account |
| POST | `/auth/login` | Public | Log in (sets auth cookie) |
| POST | `/auth/logout` | Public | Clear auth cookie |
| GET | `/auth/me` | Logged in | Get profile |
| PATCH | `/auth/me` | Customer | Update profile |
| POST | `/auth/me/addresses` | Customer | Add saved address |
| DELETE | `/auth/me/addresses/:addressId` | Customer | Remove saved address |
| GET | `/products` | Public | List menu items (`category`, `tag`, `search`, `sort`) |
| GET | `/products/:slug` | Public | Single product |
| GET | `/categories` | Public | Menu categories |
| GET | `/stores` | Public | Store list |
| POST | `/promos/validate` | Public | Validate a promo code for a subtotal |
| POST | `/orders` | Customer | Place order (server-calculated totals) |
| GET | `/orders/mine` | Customer | Order history |
| GET | `/orders/:id` | Customer (owner) | Order details |
| POST | `/orders/:id/cancel` | Customer (owner) | Cancel a newly placed order |
| GET | `/orders/track/:orderNumber` | Public | Track order status |
| GET | `/admin/stats` | Admin | Dashboard metrics |
| GET / POST / PUT / DELETE | `/admin/products` | Admin | Manage products |
| GET | `/admin/orders` | Admin | List all orders (`?status=`) |
| GET | `/admin/orders/:id` | Admin | Order details |
| PATCH | `/admin/orders/:id/status` | Admin | Update order status |

### Order status flow
Delivery: `placed → confirmed → preparing → out_for_delivery → delivered`
Pickup: `placed → confirmed → preparing → ready_for_pickup → completed`
Cancellation: `placed → cancelled` (customer can cancel while still `placed`)

---

## How It Works (key decisions)

- **Server-side pricing:** the checkout request only sends product ids and quantities.
  `POST /orders` reloads prices from MongoDB in `orderController.js` and calculates totals
  with `utils/pricing.js`, so tampering with the browser cannot change prices.
- **Order snapshots:** each order item stores name/price at purchase time, so later menu
  edits don't change past orders.
- **Auth:** passwords are hashed with bcrypt (10 rounds). A JWT is stored in an `httpOnly`,
  `sameSite` cookie that JavaScript cannot read; `requireAuth` middleware loads the user.
- **Cart:** stored in `localStorage` for guests and logged-in users. On checkout the server
  is the source of truth.
- **Business constants:** fees, statuses, roles, discount types live in
  `server/src/config/constants.js` and are read from environment variables where appropriate.
- **Menu content:** categories, products, stores and promos are seeded from
  `server/src/data/*.json`. Edit the JSON and run `npm run seed` (wipes existing data).
- **Images:** stored locally in `client/public/images/` and referenced by path in seed data.

---

## Deployment Notes

The whole app — the React site **and** the Express API — deploys as **one Vercel project**,
with [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier) as the database. You do not
need a separate backend host.

How it fits together:

- `vercel.json` builds the frontend (`npm run build` → `client/dist`) and serves it statically
  (including `/images/*` from `client/public/images/`).
- `/api/*` requests are rewritten to the serverless function `api/index.js`, which wraps the
  same Express app used locally (`server/src/app.js`).
- The client calls same-origin `/api` (no `VITE_API_URL` needed), so the browser sends
  `GET /api/products`, `/images/products/...` from the same domain.
- The API connects to Atlas, and **auto-seeds the demo menu / admin account on first request**
  when the database is empty.

> **Important:** `MONGO_URI=memory` only works locally. Vercel is serverless, so without a
> real `MONGO_URI` (Atlas) the API returns `503` and the menu / Top Deals will have no products
> or pictures. If your Vercel project was created earlier with **Root Directory = `client`**,
> change it to the repository root (leave it empty / `.`) and redeploy — otherwise
> `/api/*` and `vercel.json` are ignored.

### 1. Database — MongoDB Atlas (free)

1. Create a free cluster at <https://www.mongodb.com/atlas>.
2. Add a database user (Database Access) and allow network access from `0.0.0.0/0`
   (or your host's IPs).
3. Copy the connection string, e.g.
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/kfc?retryWrites=true&w=majority`
   (replace `USER` and `PASSWORD`).

### 2. Vercel — one project for site + API

1. Push this repository to GitHub, then in Vercel choose **Add New → Project** and import it.
   (Already imported? Open the project → **Settings → General**.)
2. Set **Root Directory** to the repository root — leave it blank / `.` (not `client`,
   not `server`). Framework preset: **Other** (`vercel.json` sets `framework: null` and the
   build settings: `npm --prefix client run build`, output `client/dist`).
3. Under **Settings → Environment Variables**, add these for **Production** (and Preview if
   you use preview deployments):

   ```env
   MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/kfc?retryWrites=true&w=majority
   JWT_SECRET=<long-random-string>
   ADMIN_NAME=KFC Admin
   ADMIN_EMAIL=you@example.com
   ADMIN_PASSWORD=<strong-password>
   CLIENT_URL=https://your-project.vercel.app
   COOKIE_SAME_SITE=lax
   DELIVERY_FEE=150
   FREE_DELIVERY_THRESHOLD=1500
   ```

   - Do **not** set `VITE_API_URL` (the default `/api` is correct for same-origin Vercel).
   - Do **not** set `MONGO_URI=memory`.
   - `JWT_SECRET` must be at least 32 random characters; `ADMIN_EMAIL` and `ADMIN_PASSWORD` must not
     be the development defaults (`admin@kfc.local` / `Admin@12345`).
   - In production the API validates these settings before connecting and returns `503` with a
     clear message listing any missing or insecure variables.
   - `CLIENT_URL` must be your final Vercel URL (or custom domain) without a trailing slash. If it
     is omitted on Vercel, the deployment's assigned Vercel URL is used automatically.
   - Vercel sets `NODE_ENV=production` automatically; you don't need to add it.
   - If the project previously had dashboard overrides for Framework Preset / Build Command /
     Output Directory, clear them — `vercel.json` sets Framework = Other,
     build = `npm --prefix client run build`, output = `client/dist`, and install =
     `npm install --include=dev && npm --prefix client install --include=dev` (so the serverless
     function dependencies and Vite are both installed).
4. **Redeploy** from the Deployments tab (environment variable changes only apply to new
   deployments).
5. Verify:
   - `https://your-project.vercel.app/api/health` → `{"status":"ok"}`
   - `https://your-project.vercel.app/api/products` → list of products with `image` paths
   - The home page, Menu and Top Deals show food pictures again.
6. Log in as admin (header → Login) with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from step 3.

`COOKIE_SAME_SITE=lax` is fine because the site and API share one domain. If you ever split
the API onto a different domain (e.g. Render/Railway), set `CLIENT_URL` to the frontend URL,
`VITE_API_URL=https://your-api-host/api` on the frontend, and `COOKIE_SAME_SITE=none` on the
API.

Never commit `.env` files; set secrets in the Vercel dashboard.

---

## Possible Next Steps

- Online payment gateway (Stripe / JazzCash / EasyPaisa) alongside Cash on Delivery
- Email/SMS order notifications
- Admin category & store management screens
- Customer reviews and ratings
- Automated tests (Vitest + Supertest) and ESLint configuration
