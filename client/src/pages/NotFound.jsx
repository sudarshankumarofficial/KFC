import { EmptyState } from '../components/Feedback.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export function NotFound() {
  usePageTitle('Page Not Found');
  return (
    <div className="container page">
      <EmptyState
        icon="search"
        title="404 — Page not found"
        text="The page you're looking for doesn't exist or may have moved."
        actionLabel="Back to Home"
        actionTo="/"
      />
    </div>
  );
}
