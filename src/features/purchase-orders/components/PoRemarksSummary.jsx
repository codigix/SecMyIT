import { TextArea } from '../../../components/ui/FormControls';
import { formatCurrency } from '../../../utils/format';
import AmountSummary from '../../sales-shared/components/AmountSummary';

/** Remarks on the left; running totals (with the A / B / C breakup for product POs) on the right. */
export default function PoRemarksSummary({ form }) {
  const { values, totals, setField } = form;
  const fmt = (v) => formatCurrency(v, values.currency);
  const breakupRows =
    values.pricingMode === 'breakup'
      ? [
          { label: 'Total Product Cost (A)', value: fmt(totals.breakup.productCost) },
          { label: 'OTC (B)', value: fmt(totals.breakup.otcCost) },
          { label: 'Management & Support (C)', value: fmt(totals.breakup.supportCost) },
        ]
      : [];

  return (
    <div className="form-split">
      <TextArea
        label="Remarks / Scope Notes"
        rows={5}
        value={values.notes}
        onChange={(e) => setField('notes', e.target.value)}
        placeholder="Enclosures, scope of work, SLA notes, log retention…"
      />
      <AmountSummary
        rows={[
          ...breakupRows,
          { label: values.pricingMode === 'breakup' ? 'Total Cost (A+B+C)' : 'PO Amount', value: fmt(totals.subtotal) },
          { label: 'GST', value: fmt(totals.taxTotal) },
          { label: 'Total Amount with GST', value: fmt(totals.total), grand: true },
        ]}
      />
    </div>
  );
}
