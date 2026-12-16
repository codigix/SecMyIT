import { useNavigate } from 'react-router-dom';
import ActivityFeed from '../../../components/ui/ActivityFeed';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import { timeAgo } from '../../../utils/format';
import { EVENT_ICON, EVENT_TONE, SALES_PATHS } from '../../sales-shared/constants';

export default function ActivityCard({ activities }) {
  const navigate = useNavigate();
  const items = (activities || []).map((a, i) => ({
    key: `${a.poId}-${a.at}-${i}`,
    icon: EVENT_ICON[a.status] || 'file',
    tone: EVENT_TONE[a.status] || 'neutral',
    title: `${a.code} · ${a.status}`,
    subtitle: a.note ? `${a.customerName} – ${a.note}` : a.customerName,
    time: timeAgo(a.at),
    onClick: () => navigate(`${SALES_PATHS.po}/${a.poId}`),
  }));

  return (
    <Card title="Recent Activities">
      {!activities ? (
        <p className="muted">Loading…</p>
      ) : items.length ? (
        <ActivityFeed items={items} />
      ) : (
        <EmptyState icon="clock" title="No activity yet" />
      )}
    </Card>
  );
}
