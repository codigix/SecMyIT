import { formatCompact } from '../../../utils/format';
import KpiStrip from '../../sales-shared/components/KpiStrip';

/** Headline numbers for the filtered list (from the API's meta.summary). */
export default function PoKpiRow({ summary: s }) {
  const money = (v) => (s ? formatCompact(v) : '—');
  return (
    <KpiStrip
      items={[
        { icon: 'file', tone: 'purple', label: 'Total POs', value: s?.totalOrders ?? '—' },
        { icon: 'money', tone: 'blue', label: 'PO Amount', value: money(s?.orderValue) },
        { icon: 'receipt', tone: 'orange', label: 'Invoiced', value: money(s?.invoiced) },
        { icon: 'wallet', tone: 'teal', label: 'Received', value: money(s?.amountReceived) },
        { icon: 'clock', tone: 'coral', label: 'Pending', value: money(s?.outstanding) },
      ]}
    />
  );
}
