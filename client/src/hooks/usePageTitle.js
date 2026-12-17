import { useEffect } from 'react';

const BASE_TITLE = 'KFC Pakistan';

/** Sets the browser tab title for the current page. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — ${BASE_TITLE}` : `${BASE_TITLE} — Order Fried Chicken Online`;
    return () => {
      document.title = `${BASE_TITLE} — Order Fried Chicken Online`;
    };
  }, [title]);
}
