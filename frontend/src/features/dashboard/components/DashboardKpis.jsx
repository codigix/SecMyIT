import KpiCard from '../../../components/ui/KpiCard';
import { formatMoney } from '../../../utils/format';
import { changeHint } from '../utils/dashboardFormat';

/** key/goodWhenUp describe each KPI; values come straight from the API. */
const KPIS = [
  { key: 'orderValue', label: 'Total PO Value', icon: 'receipt', tone: 'blue', money: true, goodWhenUp: true },
  { key: 'openOrders', label: 'Open Orders', icon: 'cart', tone: 'purple', money: false, goodWhenUp: true },
  { key: 'received', label: 'Amount Received', icon: 'wallet', tone: 'teal', money: true, goodWhenUp: true },
  { key: 'outstanding', label: 'Receivables', icon: 'trendUp', tone: 'coral', money: true, goodWhenUp: false },
  { key: 'overdue', label: 'Overdue', icon: 'alert', tone: 'orange', money: true, goodWhenUp: false },
];

export default function DashboardKpis({ kpis }) {
  return (
    <div className="dash-kpis">
      {KPIS.map((k) => {
        const kpi = kpis?.[k.key];
        const hint = kpi ? changeHint(kpi.change, k.goodWhenUp) : null;
        return (
          <KpiCard
            key={k.key}
            icon={k.icon}
            tone={k.tone}
            label={k.label}
            value={kpi ? (k.money ? formatMoney(kpi.value) : kpi.value) : '—'}
            hint={hint?.text}
            hintTone={hint?.tone}
          />
        );
      })}
    </div>
  );
}
