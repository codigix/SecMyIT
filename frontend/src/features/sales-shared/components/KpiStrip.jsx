import KpiCard from '../../../components/ui/KpiCard';

/** Row of compact KPI cards. items: [{ label, value, icon, tone, hint? }] */
export default function KpiStrip({ items }) {
  return (
    <div className="kpi-row" style={{ '--count': items.length }}>
      {items.map((k) => (
        <KpiCard key={k.label} compact {...k} />
      ))}
    </div>
  );
}
