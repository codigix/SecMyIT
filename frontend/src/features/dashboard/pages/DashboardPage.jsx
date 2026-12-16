import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import '../../sales-shared/sales.css';
import '../../../components/charts/charts.css';
import AccountKpis from '../components/AccountKpis';
import ActivityCard from '../components/ActivityCard';
import AlertsCard from '../components/AlertsCard';
import { AgeingCard, BillingMixCard, CustomerBillingCard, SalesTrendCard, TurnoverCard } from '../components/ChartCards';
import HeroBanner from '../components/HeroBanner';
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
          <p>{greeting()}, Accounts Team. Financial position, invoices, payments and PO-wise billing.</p>
        </div>
        <div className="dash__asof">
          {data && <span className="dash__fy">{data.financialYear.label}</span>}
          <Button icon="refresh" loading={loading && Boolean(data)} onClick={reload}>Refresh</Button>
        </div>
      </header>

      {error && !data ? (
        <EmptyState icon="alert" title="Could not load the dashboard" message={error} action={<Button icon="refresh" onClick={reload}>Retry</Button>} />
      ) : (
        <>
          <HeroBanner data={data} />
          <AccountKpis kpis={data?.kpis} />

          <div className="dash-grid dash-grid--2-1">
            <SalesTrendCard trend={data?.trend} fy={data?.financialYear} />
            <BillingMixCard mix={data?.billingMix} />
          </div>

          <div className="dash-grid dash-grid--1-1">
            <TurnoverCard compare={data?.turnoverCompare} kpis={data?.kpis} />
            <AgeingCard ageing={data?.ageing} />
          </div>

          <WorkflowCard pipeline={data?.pipeline} />

          <div className="dash-grid dash-grid--1-1">
            <CustomerBillingCard customers={data?.customerBilling} />
            <AlertsCard alerts={data?.alerts} payableAlerts={data?.payableAlerts || []} />
          </div>

          <PoBillingCard rows={data?.poBilling} />

          <div className="dash-grid dash-grid--1-1">
            <QuickActionsCard />
            <ActivityCard activities={data?.recentActivities} />
          </div>
        </>
      )}
    </div>
  );
}
