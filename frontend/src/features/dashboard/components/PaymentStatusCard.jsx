import { Link } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import StatRows from '../../../components/ui/StatRows';
import { formatMoney } from '../../../utils/format';

const LOOK = {
  all: { icon: 'file', tone: 'blue' },
  paid: { icon: 'check', tone: 'green' },
  partial: { icon: 'trendUp', tone: 'orange' },
  unpaid: { icon: 'clock', tone: 'neutral' },
  overdue: { icon: 'alert', tone: 'coral' },
};

export default function PaymentStatusCard({ paymentStatus }) {
  const rows = (paymentStatus || []).map((r) => ({ ...r, ...LOOK[r.key], amount: formatMoney(r.amount) }));
  return (
    <Card title="Payment Status" subtitle="POs in this period" actions={<Link to="/sales/payments" className="link">View All</Link>}>
      {paymentStatus ? <StatRows rows={rows} /> : <p className="muted">Loading…</p>}
    </Card>
  );
}
