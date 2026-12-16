import { formatCurrency } from '../../../utils/format';
import AmountSummary from '../../sales-shared/components/AmountSummary';

/** PO Amount · Tax / GST · Total PO Amount (live in the form). */
export default function PoTotalsSummary({ subtotal, taxTotal, total, currency }) {
  const fmt = (v) => formatCurrency(v, currency);
  return (
    <AmountSummary
      rows={[
        { label: 'PO Amount', value: fmt(subtotal) },
        { label: 'Tax / GST', value: fmt(taxTotal) },
        { label: 'Total PO Amount', value: fmt(total), grand: true },
      ]}
    />
  );
}
