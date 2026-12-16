import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import Pagination from '../../../components/ui/Pagination';
import WorkflowStepper from './WorkflowStepper';
import '../sales.css';

/**
 * Common frame of every Sales list page:
 * header · workflow stepper · KPI strip · card(filters, table, pagination) · overlays.
 */
export default function SalesListLayout({ step, title, description, actions, kpis, filters, list, errorTitle, children, overlays }) {
  return (
    <div className="page">
      <PageHeader breadcrumbs={[{ label: 'Accounts' }, { label: title }]} title={title} description={description} actions={actions} />
      <WorkflowStepper current={step} />
      {kpis}
      <Card flush className="list-card">
        {filters}
        {list.error ? (
          <EmptyState
            icon="alert"
            title={errorTitle}
            message={list.error}
            action={<Button icon="refresh" onClick={list.reload}>Retry</Button>}
          />
        ) : (
          children
        )}
        <Pagination meta={list.meta} onPage={list.setPage} onLimit={list.setLimit} />
      </Card>
      {overlays}
    </div>
  );
}
