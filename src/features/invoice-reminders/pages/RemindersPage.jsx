import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import SearchInput from '../../../components/ui/SearchInput';
import { formatDate } from '../../../utils/format';
import WorkflowStepper from '../../sales-shared/components/WorkflowStepper';
import '../../sales-shared/sales.css';
import ReminderCards from '../components/ReminderCards';
import ReminderTable from '../components/ReminderTable';
import { TYPE_BY_KEY } from '../constants';
import { useReminders } from '../hooks/useReminders';

/**
 * Automatic invoice reminders: every milestone that needs billing, payment
 * follow-up or a sales invoice — with a one-click action into the right form.
 */
export default function RemindersPage() {
  const r = useReminders();

  return (
    <div className="page">
      <PageHeader
        breadcrumbs={[{ label: 'Accounts' }, { label: 'Invoice Reminders' }]}
        title="Invoice Reminders"
        description="Next billing milestones, pending invoices and overdue payments — repeat PI → Payment → Invoice for each milestone"
        actions={<Button icon="refresh" onClick={r.reload}>Refresh</Button>}
      />
      <WorkflowStepper current="reminders" />
      <ReminderCards summary={r.summary} active={r.type} onSelect={r.setType} />

      <Card
        flush
        className="list-card"
        title={r.type ? TYPE_BY_KEY[r.type].label : 'All Reminders'}
        subtitle={r.data ? `${r.items.length} item(s) · as of ${formatDate(r.data.today)}` : ' '}
        actions={<div style={{ width: 280 }}><SearchInput value={r.search} onChange={r.setSearch} placeholder="Search customer, PO, milestone…" /></div>}
      >
        {r.error ? (
          <EmptyState icon="alert" title="Could not load reminders" message={r.error} action={<Button icon="refresh" onClick={r.reload}>Retry</Button>} />
        ) : (
          <ReminderTable items={r.items} loading={r.loading} filtered={Boolean(r.type || r.search)} />
        )}
      </Card>
    </div>
  );
}
