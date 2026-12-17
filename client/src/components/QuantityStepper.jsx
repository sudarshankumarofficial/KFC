import { Icon } from './Icon.jsx';

/** Accessible − / qty / + control used in the cart, drawer and product page. */
export function QuantityStepper({ value, onChange, min = 1, max = 50, compact = false }) {
  return (
    <div className={`stepper ${compact ? 'stepper--compact' : ''}`} role="group" aria-label="Quantity">
      <button
        type="button"
        className="stepper__btn"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Icon name="minus" size={14} />
      </button>
      <span className="stepper__value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}
