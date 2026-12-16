import { PAYMENT_MODES } from '../../sales-shared/constants';

/** Segmented control: Bank · UPI · Cheque · Cash */
export default function ModePicker({ value, onChange }) {
  return (
    <div className="field">
      <span className="field__label">Payment Mode <b className="field__req">*</b></span>
      <div className="segmented" role="radiogroup" aria-label="Payment mode">
        {PAYMENT_MODES.map((m) => (
          <button key={m} type="button" role="radio" aria-checked={value === m} className={value === m ? 'is-active' : ''} onClick={() => onChange(m)}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
