/**
 * Site-wide content that isn't stored in the database: navigation links,
 * hero text, promo banners and footer columns. Edit here instead of hunting
 * through components.
 */

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Explore Menu', to: '/menu' },
  { label: 'Deals', to: '/deals' },
  { label: 'Track Order', to: '/track' },
  { label: 'Stores', to: '/stores' },
  { label: 'Contact', to: '/contact' },
  { label: 'About', to: '/about' },
];

export const HERO = {
  image: '/images/hero/home-hero.jpg',
  eyebrow: 'KFC Pakistan',
  title: 'Hot & Crispy, delivered to your door',
  subtitle:
    'Hand-breaded chicken, signature burgers and family buckets — freshly prepared and delivered hot, or ready for pickup.',
  primaryCta: { label: 'Order Now', to: '/menu' },
  secondaryCta: { label: 'View Deals', to: '/deals' },
};

export const PROMO_BANNERS = [
  {
    title: 'Pickup Made Easy',
    text: 'Order ahead and grab your meal without waiting in line.',
    cta: { label: 'Browse Menu', to: '/menu' },
    image: '/images/products/crispy-duo-box.png',
    tone: 'red',
  },
  {
    title: 'Mitao Bhook',
    text: 'Every Value Bucket helps share a meal with someone in need.',
    cta: { label: 'Learn More', to: '/about' },
    image: '/images/products/value-bucket.png',
    tone: 'dark',
  },
];

export const FOOTER_COLUMNS = [
  {
    title: 'Explore',
    links: [
      { label: 'Explore Menu', to: '/menu' },
      { label: 'Deals', to: '/deals' },
      { label: 'Track Order', to: '/track' },
      { label: 'Find a Store', to: '/stores' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Login', to: '/login' },
      { label: 'Create Account', to: '/register' },
      { label: 'My Account', to: '/account' },
      { label: 'My Cart', to: '/cart' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Mitao Bhook', to: '/about' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track Order', to: '/track' },
      { label: 'Store Locator', to: '/stores' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },
];

export const CONTACT = {
  helpline: '111-532-532',
  email: 'support@kfc.example',
  hours: 'Daily, 11:00 AM – 2:00 AM',
  address: 'Main Boulevard, Gulberg III, Lahore, Pakistan',
};

export const SOCIAL_LINKS = [
  { label: 'Facebook', href: 'https://facebook.com', icon: 'facebook' },
  { label: 'Instagram', href: 'https://instagram.com', icon: 'instagram' },
  { label: 'YouTube', href: 'https://youtube.com', icon: 'youtube' },
];
