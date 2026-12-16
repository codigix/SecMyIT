import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ColumnChart from '../../../components/charts/ColumnChart';
import RingChart from '../../../components/charts/RingChart';
import StackedBars from '../../../components/charts/StackedBars';
import TrendLine from '../../../components/charts/TrendLine';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCompact, formatMoney } from '../../../utils/format';
import { DASH_PATHS } from '../constants';

const compact = (v) => formatCompact(v);
const Loading = () => <div className="chart-skeleton" aria-label="Loading" />;

/** Month-wise sales invoiced, payments received and purchases (current FY). */
export function SalesTrendCard({ trend, fy }) {
  return (
    <Card title="Sales, Collections & Purchases" subtitle={fy ? `${fy.label} · month-wise, incl. GST · hover a month` : ' '}>
      {!trend ? (
        <Loading />
      ) : (
        <ColumnChart
          height={210}
          labels={trend.map((p) => p.label)}
          format={compact}
          series={[
            { key: 'sales', label: 'Sales invoiced', color: 'var(--viz-1)', values: trend.map((p) => p.sales) },
            { key: 'received', label: 'Payment received', color: 'var(--viz-3)', values: trend.map((p) => p.received) },
            { key: 'purchase', label: 'Purchases', color: 'var(--viz-2)', values: trend.map((p) => p.purchase) },
          ]}
        />
      )}
    </Card>
  );
}

/** Cumulative turnover: this FY so far vs the whole of last FY. */
export function TurnoverCard({ compare, kpis }) {
  return (
    <Card
      title="Turnover Growth"
      subtitle={kpis ? `Cumulative, excl. GST · ${kpis.currentYearTurnover.label} vs ${kpis.lastYearTurnover.label}` : ' '}
    >
      {!compare ? (
        <Loading />
      ) : (
        <TrendLine
          height={200}
          labels={compare.map((p) => p.label)}
          format={compact}
          series={[
            { key: 'current', label: kpis?.currentYearTurnover.label || 'This FY', color: 'var(--viz-1)', values: compare.map((p) => p.current) },
            { key: 'last', label: kpis?.lastYearTurnover.label || 'Last FY', color: 'var(--viz-2)', values: compare.map((p) => p.last), dashed: true },
          ]}
        />
      )}
    </Card>
  );
}

const MIX_COLORS = { completed: 'var(--viz-1)', toInvoice: 'var(--viz-2)', awaiting: 'var(--viz-3)', piDue: 'var(--viz-4)', upcoming: 'var(--viz-5)' };

/** Where the registered PO value stands: milestone value by billing stage. */
export function BillingMixCard({ mix }) {
  return (
    <Card title="PO Billing Status" subtitle="Milestone value by stage · hover a part">
      {!mix ? (
        <Loading />
      ) : (
        <RingChart
          centerLabel="Registered PO value"
          format={compact}
          segments={mix.map((m) => ({ key: m.key, label: m.label, value: m.amount, color: MIX_COLORS[m.key], sub: `${m.count} milestone(s)` }))}
        />
      )}
    </Card>
  );
}

const AGE_COLORS = { notDue: 'var(--st-good)', d30: 'var(--st-warning)', d60: 'var(--st-serious)', d90: 'var(--st-critical)', d90plus: '#a32a2b' };

/** Receivable / payable ageing in overdue-day buckets (status colours, with labels). */
export function AgeingCard({ ageing }) {
  const [side, setSide] = useState('receivable');
  const navigate = useNavigate();
  const buckets = ageing?.[side] || [];
  const total = buckets.reduce((s, b) => s + b.amount, 0);
  const max = Math.max(1, ...buckets.map((b) => b.amount));

  return (
    <Card
      title="Ageing Analysis"
      subtitle={ageing ? `${side === 'receivable' ? 'Customer' : 'Vendor'} dues by days overdue · total ${formatMoney(total)}` : ' '}
      actions={
        <div className="seg-toggle" role="tablist">
          {['receivable', 'payable'].map((s) => (
            <button key={s} type="button" role="tab" aria-selected={side === s} className={side === s ? 'is-active' : ''} onClick={() => setSide(s)}>
              {s === 'receivable' ? 'Receivable' : 'Payable'}
            </button>
          ))}
        </div>
      }
    >
      {!ageing ? (
        <Loading />
      ) : total === 0 ? (
        <EmptyState icon="check" title={`No open ${side}s`} message={side === 'payable' ? 'Enter purchase invoices to track vendor dues.' : 'Every proforma is paid.'} />
      ) : (
        <ul className="ageing">
          {buckets.map((b) => (
            <li key={b.key} className="ageing__row" title={`${b.label}: ${formatMoney(b.amount)} · ${b.count} item(s)`} onClick={() => navigate(side === 'receivable' ? DASH_PATHS.reminders : DASH_PATHS.purchase)}>
              <span className="ageing__label">
                <i style={{ background: AGE_COLORS[b.key] }} />
                {b.label}
              </span>
              <span className="ageing__track">
                <span className="ageing__bar" style={{ width: `${(b.amount / max) * 100}%`, background: AGE_COLORS[b.key] }} />
                <b className="num">{b.amount ? formatCompact(b.amount) : '—'}</b>
              </span>
              <small className="num">{total ? `${Math.round((b.amount / total) * 100)}%` : ''}</small>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** Customer-wise billing: received, receivable and yet to bill on one scale. */
export function CustomerBillingCard({ customers }) {
  const navigate = useNavigate();
  return (
    <Card title="Customer-wise Billing" subtitle="Top customers by PO value · hover for the split">
      {!customers ? (
        <Loading />
      ) : !customers.length ? (
        <EmptyState icon="users" title="No registered POs" />
      ) : (
        <StackedBars
          format={compact}
          parts={[
            { key: 'received', label: 'Received', color: 'var(--viz-1)' },
            { key: 'receivable', label: 'Receivable', color: 'var(--viz-2)' },
            { key: 'toBill', label: 'Yet to bill', color: 'var(--viz-3)' },
          ]}
          rows={customers.map((c) => ({
            key: c.name,
            label: c.name,
            sub: c.overdue > 0 ? `${c.pos} PO · ${formatCompact(c.overdue)} overdue` : `${c.pos} PO`,
            values: { received: c.received, receivable: c.receivable, toBill: c.toBill },
          }))}
          onRowClick={() => navigate(DASH_PATHS.customers)}
        />
      )}
    </Card>
  );
}
