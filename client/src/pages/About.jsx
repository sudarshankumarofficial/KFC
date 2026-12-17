import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export function About() {
  usePageTitle('About Us');

  return (
    <div className="container page page--narrow">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Our story</p>
          <h1>About This Project</h1>
        </div>
      </header>

      <section className="panel about-section">
        <h2>Made for learning full-stack development</h2>
        <p>
          This website is a full-stack ordering demo inspired by the KFC Pakistan menu. It was
          rebuilt from a static HTML/CSS page into a complete MERN application: a React frontend,
          an Express REST API, and a MongoDB database.
        </p>
        <p>
          You can browse the menu, filter by category, apply promo codes, place Cash on Delivery
          orders, track them by order number, and manage everything from an admin dashboard.
        </p>
        <div className="about-features">
          <div className="about-feature">
            <Icon name="package" size={22} />
            <strong>Menu &amp; Deals</strong>
            <span>Categories, search, sorting and product pages.</span>
          </div>
          <div className="about-feature">
            <Icon name="cart" size={22} />
            <strong>Bucket &amp; Checkout</strong>
            <span>Persistent cart, promo codes, delivery or pickup.</span>
          </div>
          <div className="about-feature">
            <Icon name="mapPin" size={22} />
            <strong>Order Tracking</strong>
            <span>Live status timeline and order history.</span>
          </div>
          <div className="about-feature">
            <Icon name="dashboard" size={22} />
            <strong>Admin Panel</strong>
            <span>Manage products, prices and order statuses.</span>
          </div>
        </div>
      </section>

      <section className="panel about-section">
        <h2>Mitao Bhook</h2>
        <p>
          The Value Bucket on our menu highlights a real KFC Pakistan initiative: for every bucket
          sold, a contribution is made to help share meals with those in need. Learn more from
          official KFC Pakistan channels.
        </p>
        <Link to="/menu/sharing" className="btn btn--primary">
          Explore Sharing Buckets
          <Icon name="arrowRight" size={18} />
        </Link>
      </section>

      <section className="panel about-section about-section--note">
        <h2>Disclaimer</h2>
        <p>
          This is an educational portfolio project. It is not affiliated with, endorsed by, or
          connected to Yum! Brands or KFC. All product names and images belong to their respective
          owners and are used here only to demonstrate web development skills.
        </p>
      </section>
    </div>
  );
}
