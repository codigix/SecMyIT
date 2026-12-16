import Card from '../../../components/ui/Card';
import LineChart from '../../../components/ui/LineChart';
import { formatCompact } from '../../../utils/format';

const GRAIN = { day: 'Daily', week: 'Weekly', month: 'Monthly' };

export default function TrendCard({ trend }) {
  const points = trend?.points || [];
  return (
    <Card title="PO Value vs Collections" subtitle={trend ? `${GRAIN[trend.granularity]}, by PO date` : ' '}>
      {trend ? (
        <LineChart
          labels={points.map((p) => p.label)}
          format={(v) => formatCompact(v)}
          series={[
            { key: 'orders', label: 'PO value', color: 'var(--primary)', values: points.map((p) => p.orderValue) },
            { key: 'received', label: 'Received', color: 'var(--teal)', values: points.map((p) => p.received) },
          ]}
        />
      ) : (
        <p className="muted">Loading…</p>
      )}
    </Card>
  );
}
