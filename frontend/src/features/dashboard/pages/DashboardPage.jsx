import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import { formatDate } from '../../../utils/format';
import '../../sales-shared/sales.css';
import AccountKpis from '../components/AccountKpis';
import ActivityCard from '../components/ActivityCard';
import AlertsCard from '../components/AlertsCard';
import FyTrendCard from '../components/FyTrendCard';
import PoBillingCard from '../components/PoBillingCard';
import QuickActionsCard from '../components/QuickActionsCard';
import WorkflowCard from '../components/WorkflowCard';
import { useDashboard } from '../hooks/useDashboard';
import { greeting } from '../utils/dashboardFormat';
import '../dashboard.css';

/**
 * Account Dashboard: financial position, invoice status, payment tracking and
 * PO-wise billing, all as of today. Every widget reads one /dashboard response.
 */
export default function DashboardPage() {
  const { data, loading, error, reload } = useDashboard();

  return (
    <div className={`dash ${loading && data ? 'dash--refreshing' : ''}`}>
      <header className="dash__head">
        <div>
          <h1>Account Dashboard</h1>
          <p>{greeting()}, Accounts Team. Company financial position, invoices, payments and PO-wise billing.</p>
        </div>
        <div className="dash__asof">
          {data && (
            <span>
              As of <b>{formatDate(data.today)}</b> · {data.financialYear.label}
            </span>
          )}
          <Button icon="refresh" loading={loading && Boolean(data)} onClick={reload}>Refresh</Button>
        </div>
      </header>

      {error && !data ? (
        <EmptyState icon="alert" title="Could not load the dashboard" message={error} action={<Button icon="refresh" onClick={reload}>Retry</Button>} />
      ) : (
        <>
          <AccountKpis kpis={data?.kpis} />
          <WorkflowCard pipeline={data?.pipeline} />

          <div className="dash-layout">
            <div className="dash-area dash-area--alerts"><AlertsCard alerts={data?.alerts} payableAlerts={data?.payableAlerts || []} /></div>
            <div className="dash-area dash-area--trend"><FyTrendCard trend={data?.trend} fy={data?.financialYear} /></div>
          </div>

          <PoBillingCard rows={data?.poBilling} />

          <div className="dash-layout dash-layout--bottom">
            <div className="dash-area"><QuickActionsCard /></div>
            <div className="dash-area"><ActivityCard activities={data?.recentActivities} /></div>
          </div>
        </>
      )}
    </div>
  );
}
