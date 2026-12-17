import { Link } from 'react-router-dom';
import { FOOTER_COLUMNS, SOCIAL_LINKS } from '../config/site.js';
import { Icon } from './Icon.jsx';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <Link to="/" className="header__logo" aria-label="KFC home">
              <img src="/images/logo.svg" alt="KFC" width="86" height="36" />
            </Link>
            <p>Hot &amp; crispy chicken, burgers and buckets — delivered fresh or ready for pickup.</p>
            <div className="footer__social">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={social.label}
                  className="footer__social-link"
                >
                  <Icon name={social.icon} size={18} />
                </a>
              ))}
            </div>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} className="footer__column" aria-label={column.title}>
              <h3>{column.title}</h3>
              {column.links.map((link) => (
                <Link key={`${column.title}-${link.label}`} to={link.to}>
                  {link.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>

        <div className="footer__bottom">
          <span>© {year} KFC Website. All rights reserved.</span>
          <span className="footer__disclaimer">
            Educational demo project — not affiliated with or endorsed by KFC.
          </span>
        </div>
      </div>
    </footer>
  );
}
