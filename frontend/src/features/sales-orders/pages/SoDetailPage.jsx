import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import Spinner from '../../../components/ui/Spinner';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useDocument } from '../../../hooks/useDocument';
import { salesOrderApi } from '../../../services/api/salesOrderApi';
import { formatCurrency, formatDate } from '../../../utils/format';
import AmountSummary from '../../sales-shared/components/AmountSummary';
import Facts from '../../sales-shared/components/Facts';
import LinkedDocs from '../../sales-shared/components/LinkedDocs';
import MilestoneTracker from '../../sales-shared/components/MilestoneTracker';
import NextStepBanner from '../../sales-shared/components/NextStepBanner';
import ProgressBar from '../../sales-shared/components/ProgressBar';
import StatusBadge from '../../sales-shared/components/StatusBadge';
import WorkflowStepper from '../../sales-shared/components/WorkflowStepper';
import { SALES_PATHS } from '../../sales-shared/constants';
import { nextMilestoneAction } from '../../sales-shared/utils/milestoneActions';
import '../../sales-shared/sales.css';

function nextStep(so, confirm) {
  if (so.status === 'Draft') return { tone: 'orange', icon: 'cart', text: 'Confirm this sales order to start raising proforma invoices.', action: { label: 'Confirm Order', icon: 'check', onClick: confirm } };
  if (so.status === 'Closed') return { tone: 'green', icon: 'check', text: 'Order closed automatically — every milestone is invoiced and paid.' };
  if (so.status === 'Cancelled') return null;
  const po = { id: so.poId, salesOrder: so };
  const m = so.milestones.find((x) => nextMilestoneAction(po, x));
  if (!m) return null;
  const action = nextMilestoneAction(po, m);
  return { tone: m.overdue ? 'orange' : 'blue', icon: action.icon, text: `Next: ${m.name} (${m.percent}%) — ${m.stage}${m.overdue ? ' · overdue' : ''}. The order closes when all milestones are completed.`, action };
}

/** /sales/orders/:id — milestone-by-milestone billing tracker for one order. */
export default function SoDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { doc: so, loading, error, reload } = useDocument(salesOrderApi, id);
  const { busy, run } = useActionRunner(reload);
  const [dialog, setDialog] = useState(null);

  if (error) return <EmptyState icon="alert" title="Sales order not found" message={error} />;
  if (loading && !so) return <Spinner />;
  if (!so) return null;

  const can = so.permissions;
  const money = (v) => formatCurrency(v, so.currency);
  const confirm = () => run(() => salesOrderApi.confirm(so.id), `${so.code} confirmed`);
  const done = so.milestones.filter((m) => m.stage === 'Completed').length;

  return (
    <div className="page">
      <PageHeader
        breadcrumbs={[{ label: 'Accounts' }, { label: 'Sales Order', to: SALES_PATHS.so }, { label: so.code }]}
        title={so.code}
        badge={<StatusBadge status={so.status} />}
        description={`${so.customerName} · ${so.poCode} · Customer PO ${so.customerPoNumber}`}
        actions={
          <>
            {can.canDelete && <Button variant="ghost" icon="trash" onClick={() => setDialog('delete')}>Delete</Button>}
            {can.canCancel && <Button variant="ghost" icon="close" onClick={() => setDialog('cancel')}>Cancel Order</Button>}
            {can.canEdit && <Button icon="edit" onClick={() => navigate(`${SALES_PATHS.so}/${so.id}/edit`, { state: { from: `${SALES_PATHS.so}/${so.id}` } })}>Edit</Button>}
            {can.canConfirm && <Button variant="primary" icon="check" loading={busy} onClick={confirm}>Confirm Order</Button>}
          </>
        }
      />
      <WorkflowStepper current="so" />
      <NextStepBanner step={nextStep(so, confirm)} />

      <div className="detail-layout">
        <div className="stack">
          <Card title="Order Details">
            <Facts
              items={[
                { label: 'Customer', value: so.customerName },
                { label: 'Customer PO No.', value: so.customerPoNumber },
                { label: 'Order Date', value: formatDate(so.orderDate) },
                { label: 'Expected Completion', value: formatDate(so.expectedDate) },
                { label: 'Payment Terms', value: so.paymentTermName },
                { label: 'PO Date', value: formatDate(so.po?.poDate) },
                { label: 'PO Validity', value: formatDate(so.po?.validityDate) },
                { label: 'Closed On', value: so.closedAt ? formatDate(so.closedAt) : null },
                so.remarks && { label: 'Remarks', value: so.remarks, wide: true },
              ]}
            />
          </Card>
          <Card title="Billing Milestones" subtitle={`${done} of ${so.milestones.length} completed`} flush>
            <MilestoneTracker po={{ id: so.poId, currency: so.currency, salesOrder: so }} milestones={so.milestones} showActions={so.status === 'Confirmed'} />
          </Card>
        </div>

        <div className="stack">
          <Card title="Order Summary">
            <AmountSummary
              rows={[
                { label: 'Taxable Value', value: money(so.po?.subtotal) },
                { label: 'Tax / GST', value: money(so.po?.taxTotal) },
                { label: 'Invoiced', value: money(so.invoicedAmount) },
                { label: 'Payment Received', value: money(so.receivedAmount), tone: 'green' },
                { label: 'Balance', value: money(so.balanceAmount), tone: so.balanceAmount > 0 ? 'coral' : undefined },
                { label: 'Order Amount', value: money(so.orderAmount), grand: true },
              ]}
            />
            <div className="summary-progress">
              <span className="muted">Invoiced</span>
              <ProgressBar percent={so.billingPercent} />
            </div>
          </Card>
          <Card title="Document Chain">
            <LinkedDocs
              items={[
                { icon: 'file', label: 'Customer PO', code: so.poCode, to: `${SALES_PATHS.po}/${so.poId}` },
                { icon: 'cart', label: 'Sales Order', code: so.code, status: so.status },
                ...so.milestones.map((m) => ({
                  icon: 'receipt',
                  label: `${m.name} (${m.percent}%)`,
                  code: m.pi?.code,
                  to: m.pi && `${SALES_PATHS.pi}/${m.pi.id}`,
                  status: m.stage,
                })),
              ]}
            />
          </Card>
        </div>
      </div>

      {dialog && (
        <ConfirmDialog
          open
          title={dialog === 'delete' ? 'Delete sales order?' : 'Cancel sales order?'}
          message={dialog === 'delete' ? `${so.code} will be removed. The customer PO stays.` : `${so.code} will be cancelled. You can create a new sales order for ${so.poCode} afterwards.`}
          confirmLabel={dialog === 'delete' ? 'Delete' : 'Cancel Order'}
          loading={busy}
          onConfirm={async () => {
            if (dialog === 'delete') {
              if (await run(() => salesOrderApi.remove(so.id), 'Sales order deleted')) navigate(SALES_PATHS.so);
            } else if (await run(() => salesOrderApi.cancel(so.id), 'Sales order cancelled')) setDialog(null);
          }}
          onCancel={() => setDialog(null)}
        />
      )}
    </div>
  );
}
