import Card from '../../../components/ui/Card';
import LineChart from '../../../components/ui/LineChart';
import { formatCompact } from '../../../utils/format';

/** Month-wise sales invoiced, money received and purchases for the current financial year. */
export default function FyTrendCard({ trend, fy }) {
  return (
    <Card title="Month-wise Sales, Collections & Purchases" subtitle={fy ? `${fy.label} · April to date (incl. GST)` : ' '}>
      {trend ? (
        <LineChart
          labels={trend.map((p) => p.label)}
          format={(v) => formatCompact(v)}
          series={[
            { key: 'sales', label: 'Sales invoiced', color: 'var(--purple)', values: trend.map((p) => p.sales) },
            { key: 'received', label: 'Payment received', color: 'var(--teal)', values: trend.map((p) => p.received) },
            { key: 'purchase', label: 'Purchases', color: 'var(--orange)', values: trend.map((p) => p.purchase) },
          ]}
        />
      ) : (
        <p className="muted">Loading…</p>
      )}
    </Card>
  );
}
