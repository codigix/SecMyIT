import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import Spinner from '../../../components/ui/Spinner';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useDocument } from '../../../hooks/useDocument';
import { purchaseOrderApi } from '../../../services/api/purchaseOrderApi';
import NextStepBanner from '../../sales-shared/components/NextStepBanner';
import StatusBadge from '../../sales-shared/components/StatusBadge';
import WorkflowStepper from '../../sales-shared/components/WorkflowStepper';
import { SALES_PATHS } from '../../sales-shared/constants';
import '../../sales-shared/sales.css';
import PoDeleteDialog from '../components/PoDeleteDialog';
import PoDetailView from '../components/PoDetailView';
import { poNextStep } from '../utils/poNextStep';
import '../purchaseOrders.css';

/** /sales/customer-po/:id — the PO as the hub of its sales workflow. */
export default function PoDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { doc: po, loading, error, reload } = useDocument(purchaseOrderApi, id);
  const { busy, run } = useActionRunner(reload);
  const [dialog, setDialog] = useState(null); // 'delete' | 'cancel'

  if (error) return <EmptyState icon="alert" title="Customer PO not found" message={error} />;
  if (loading && !po) return <Spinner />;
  if (!po) return null;

  const can = po.permissions;
  const submit = () => run(() => purchaseOrderApi.submit(po.id), `${po.code} submitted`);
  const here = `${SALES_PATHS.po}/${po.id}`;

  return (
    <div className="page">
      <PageHeader
        breadcrumbs={[{ label: 'Accounts' }, { label: 'Customer PO', to: SALES_PATHS.po }, { label: po.code }]}
        title={po.code}
        badge={<StatusBadge status={po.status} />}
        description={`${po.customerName} · Customer PO ${po.customerPoNumber}`}
        actions={
          <>
            {can.canDelete && <Button variant="ghost" icon="trash" onClick={() => setDialog('delete')}>Delete</Button>}
            {can.canCancel && <Button variant="ghost" icon="close" onClick={() => setDialog('cancel')}>Cancel PO</Button>}
            {can.canEdit && <Button icon="edit" onClick={() => navigate(`${SALES_PATHS.po}/${po.id}/edit`, { state: { from: here } })}>Edit</Button>}
            {can.canSubmit && <Button variant="primary" icon="check" loading={busy} onClick={submit}>Submit PO</Button>}
            {can.canCreateOrder && <Button variant="primary" icon="cart" onClick={() => navigate(`${SALES_PATHS.so}/new?poId=${po.id}`)}>Create Sales Order</Button>}
            {po.salesOrder && <Button icon="cart" onClick={() => navigate(`${SALES_PATHS.so}/${po.salesOrder.id}`)}>View Sales Order</Button>}
          </>
        }
      />
      <WorkflowStepper current="po" />
      <NextStepBanner step={poNextStep(po, submit)} />

      <PoDetailView po={po} />

      {dialog === 'delete' && (
        <PoDeleteDialog
          po={po}
          busy={busy}
          onConfirm={async () => (await run(() => purchaseOrderApi.remove(po.id), 'Customer PO deleted')) && navigate(SALES_PATHS.po)}
          onCancel={() => setDialog(null)}
        />
      )}
      {dialog === 'cancel' && (
        <ConfirmDialog
          open
          title="Cancel this customer PO?"
          message={`${po.code} will be marked as cancelled and no further billing can be raised against it.`}
          confirmLabel="Cancel PO"
          loading={busy}
          onConfirm={async () => (await run(() => purchaseOrderApi.cancel(po.id, { note: 'Cancelled by user' }), 'Customer PO cancelled')) && setDialog(null)}
          onCancel={() => setDialog(null)}
        />
      )}
    </div>
  );
}
