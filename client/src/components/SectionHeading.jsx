import { Link } from 'react-router-dom';
import { Icon } from './Icon.jsx';

/** Section header with a red accent bar and optional "View all" link. */
export function SectionHeading({ title, subtitle, linkTo, linkLabel = 'View all' }) {
  return (
    <div className="section-heading">
      <div>
        <h2 className="section-heading__title">{title}</h2>
        {subtitle && <p className="section-heading__subtitle">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} className="section-heading__link">
          {linkLabel}
          <Icon name="arrowRight" size={16} />
        </Link>
      )}
    </div>
  );
}
