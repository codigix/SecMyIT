import Card from '../../../components/ui/Card';
import DonutChart from '../../../components/ui/DonutChart';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCompact } from '../../../utils/format';
import { CUSTOMER_COLORS } from '../constants';

export default function CustomerDonutCard({ byCustomer }) {
  const segments = (byCustomer || []).map((c, i) => ({
    key: c.customerId,
    label: c.name,
    value: c.value,
    color: CUSTOMER_COLORS[i % CUSTOMER_COLORS.length],
  }));
  const total = segments.reduce((s, x) => s + x.value, 0);

  return (
    <Card title="PO Value by Customer" subtitle="Share of order value in the period">
      {!byCustomer ? (
        <p className="muted">Loading…</p>
      ) : total === 0 ? (
        <EmptyState icon="inbox" title="No orders in this period" />
      ) : (
        <DonutChart segments={segments} center={{ value: formatCompact(total), label: 'Total PO value' }} />
      )}
    </Card>
  );
}
