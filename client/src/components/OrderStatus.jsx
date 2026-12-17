import { ORDER_TIMELINE, formatDate, getStatusLabel } from '../utils/format.js';
import { Icon } from './Icon.jsx';

export function StatusBadge({ status }) {
  return <span className={`status-badge status-badge--${status}`}>{getStatusLabel(status)}</span>;
}

/**
 * Vertical progress timeline for an order. Shows the five main steps for the
 * order's delivery type, plus a clear notice when the order was cancelled.
 */
export function OrderTimeline({ status, deliveryType, history = [] }) {
  const steps = ORDER_TIMELINE[deliveryType] || ORDER_TIMELINE.delivery;

  if (status === 'cancelled') {
    const cancelledEntry = history.find((entry) => entry.status === 'cancelled');
    return (
      <div className="timeline-cancelled">
        <Icon name="info" size={20} />
        <div>
          <strong>Order cancelled</strong>
          {cancelledEntry && <span> on {formatDate(cancelledEntry.at)}</span>}
        </div>
      </div>
    );
  }

  const currentIndex = Math.max(0, steps.indexOf(status));

  return (
    <ol className="timeline">
      {steps.map((step, index) => {
        const isDone = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const entry = [...history].reverse().find((item) => item.status === step);
        return (
          <li key={step} className={`timeline__step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}>
            <span className="timeline__dot">{isDone && <Icon name="check" size={12} />}</span>
            <div className="timeline__content">
              <strong>{getStatusLabel(step)}</strong>
              {entry && <span>{formatDate(entry.at)}</span>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
