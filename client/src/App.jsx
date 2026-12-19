import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import {
  AdminRoute,
  GuestOnlyRoute,
  ProtectedRoute,
  StorefrontRoute,
} from './components/RouteGuards.jsx';
import { About } from './pages/About.jsx';
import { Account } from './pages/Account.jsx';
import { CartPage } from './pages/CartPage.jsx';
import { Checkout } from './pages/Checkout.jsx';
import { Contact } from './pages/Contact.jsx';
import { Deals } from './pages/Deals.jsx';
import { Home } from './pages/Home.jsx';
import { Login } from './pages/Login.jsx';
import { Menu } from './pages/Menu.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { OrderDetail } from './pages/OrderDetail.jsx';
import { ProductDetail } from './pages/ProductDetail.jsx';
import { Register } from './pages/Register.jsx';
import { Stores } from './pages/Stores.jsx';
import { TrackOrder } from './pages/TrackOrder.jsx';
import { AdminDashboard } from './pages/admin/AdminDashboard.jsx';
import { AdminLayout } from './pages/admin/AdminLayout.jsx';
import { AdminOrderDetail } from './pages/admin/AdminOrderDetail.jsx';
import { AdminOrders } from './pages/admin/AdminOrders.jsx';
import { AdminProducts } from './pages/admin/AdminProducts.jsx';

export default function App() {
  return (
    <Routes>
      {/* Customer storefront + auth pages. Admins are redirected to /admin. */}
      <Route
        element={
          <StorefrontRoute>
            <Layout />
          </StorefrontRoute>
        }
      >
        {/* Public pages */}
        <Route index element={<Home />} />
        <Route path="menu" element={<Menu />} />
        <Route path="menu/:categorySlug" element={<Menu />} />
        <Route path="deals" element={<Deals />} />
        <Route path="product/:slug" element={<ProductDetail />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="track" element={<TrackOrder />} />
        <Route path="stores" element={<Stores />} />
        <Route path="contact" element={<Contact />} />
        <Route path="about" element={<About />} />

        {/* Auth pages (redirect away if already logged in) */}
        <Route
          path="login"
          element={
            <GuestOnlyRoute>
              <Login />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="register"
          element={
            <GuestOnlyRoute>
              <Register />
            </GuestOnlyRoute>
          }
        />

        {/* Logged-in customer pages */}
        <Route
          path="checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="order/:id"
          element={
            <ProtectedRoute>
              <OrderDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="account"
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin portal — separate shell with no storefront navigation. */}
      <Route
        path="admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="orders/:id" element={<AdminOrderDetail />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}
