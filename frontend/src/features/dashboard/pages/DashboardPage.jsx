import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import ActivityCard from '../components/ActivityCard';
import CustomerDonutCard from '../components/CustomerDonutCard';
import DashboardKpis from '../components/DashboardKpis';
import DateRangeSelect from '../components/DateRangeSelect';
import PaymentStatusCard from '../components/PaymentStatusCard';
import QuickActionsCard from '../components/QuickActionsCard';
import TrendCard from '../components/TrendCard';
import UpcomingDeliveriesCard from '../components/UpcomingDeliveriesCard';
import { useDashboard } from '../hooks/useDashboard';
import { greeting } from '../utils/dashboardFormat';
import '../dashboard.css';

/** Home page. Every widget receives a slice of one /dashboard response. */
export default function DashboardPage() {
  const { days, setDays, data, loading, error, reload } = useDashboard();

  return (
    <div className={`dash ${loading && data ? 'dash--refreshing' : ''}`}>
      <header className="dash__head">
        <div>
          <h1>{greeting()}, Accounts Team 👋</h1>
          <p>Here’s what’s happening with your purchase orders today.</p>
        </div>
        <DateRangeSelect days={days} range={data?.range} onChange={setDays} />
      </header>

      {error && !data ? (
        <EmptyState
          icon="alert"
          title="Could not load the dashboard"
          message={error}
          action={<Button icon="refresh" onClick={reload}>Retry</Button>}
        />
      ) : (
        <>
          <DashboardKpis kpis={data?.kpis} />

          <div className="dash-layout">
            <div className="dash-area dash-area--trend"><TrendCard trend={data?.trend} /></div>
            <div className="dash-area dash-area--donut"><CustomerDonutCard byCustomer={data?.byCustomer} /></div>
            <div className="dash-area dash-area--quick"><QuickActionsCard /></div>
            <div className="dash-area dash-area--deliveries"><UpcomingDeliveriesCard deliveries={data?.upcomingDeliveries} /></div>
            <div className="dash-area dash-area--payment"><PaymentStatusCard paymentStatus={data?.paymentStatus} /></div>
            <div className="dash-area dash-area--activity"><ActivityCard activities={data?.recentActivities} /></div>
          </div>
        </>
      )}
    </div>
  );
}
