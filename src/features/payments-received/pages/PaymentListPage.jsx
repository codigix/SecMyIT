import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useDocument } from '../../../hooks/useDocument';
import { useDocumentList } from '../../../hooks/useDocumentList';
import { paymentReceivedApi } from '../../../services/api/paymentReceivedApi';
import { formatCompact } from '../../../utils/format';
import DocFilters from '../../sales-shared/components/DocFilters';
import KpiStrip from '../../sales-shared/components/KpiStrip';
import SalesListLayout from '../../sales-shared/components/SalesListLayout';
import { SALES_PATHS } from '../../sales-shared/constants';
import { useDrawerRoute } from '../../sales-shared/hooks/useDrawerRoute';
import { openPrint } from '../../sales-shared/utils/print';
import CustomerStatement from '../components/CustomerStatement';
import PaymentFormDrawer from '../components/PaymentFormDrawer';
import PaymentTable from '../components/PaymentTable';
import { RECEIPT_STATUSES } from '../utils/paymentForm';

export default function PaymentListPage() {
  const navigate = useNavigate();
  const drawer = useDrawerRoute(SALES_PATHS.payment);
  const list = useDocumentList(paymentReceivedApi);
  const editing = useDocument(paymentReceivedApi, drawer.editId);
  const { busy, run } = useActionRunner(list.reload);
  const [toDelete, setToDelete] = useState(null);
  const s = list.summary;

  const onSave = async (id, payload, onFieldErrors) => {
    const message = payload.action === 'confirm' ? 'Payment receipt confirmed' : 'Payment receipt saved';
    const saved = await run(() => (id ? paymentReceivedApi.update(id, payload) : paymentReceivedApi.create(payload)), message, onFieldErrors);
    if (saved) navigate(`${SALES_PATHS.payment}/${saved.id}`);
  };

  const handlers = {
    view: (r) => drawer.openView(r.id),
    edit: (r) => drawer.openEdit(r.id),
    confirm: (r) => run(() => paymentReceivedApi.confirm(r.id), `${r.code} confirmed`),
    print: (r) => openPrint('receipt', r.id),
    remove: setToDelete,
  };

  return (
    <SalesListLayout
      step="payment"
      title="Payment Received"
      description="Customer payments recorded against proforma invoices — partial and full"
      actions={<Button variant="primary" icon="plus" onClick={() => drawer.openCreate()}>Add Payment Received</Button>}
      kpis={
        <KpiStrip
          items={[
            { icon: 'receipt', tone: 'purple', label: 'Receipts', value: s?.total ?? '—' },
            { icon: 'wallet', tone: 'teal', label: 'Amount Received', value: s ? formatCompact(s.received) : '—' },
            { icon: 'trendUp', tone: 'orange', label: 'Partial Payments', value: s?.partial ?? '—' },
            { icon: 'file', tone: 'blue', label: 'Drafts', value: s?.drafts ?? '—' },
          ]}
        />
      }
      filters={<DocFilters list={list} statuses={RECEIPT_STATUSES} searchPlaceholder="Search receipt, PI, PO, customer, reference…" dateLabel="Receipt Date" />}
      list={list}
      errorTitle="Could not load payments"
      overlays={
        <>
          {s?.statements?.map((st) => <CustomerStatement key={st.customerId} statement={st} />)}
          {(drawer.isCreate || (drawer.editId && editing.doc)) && (
            <PaymentFormDrawer
              key={drawer.editId || 'new'}
              receipt={drawer.isCreate ? null : editing.doc}
              presetPiId={drawer.params.get('piId')}
              busy={busy}
              onSave={onSave}
              onClose={drawer.close}
            />
          )}
          {toDelete && (
            <ConfirmDialog
              open
              title="Delete receipt?"
              message={`${toDelete.code} is a draft and will be removed.`}
              confirmLabel="Delete"
              loading={busy}
              onConfirm={async () => (await run(() => paymentReceivedApi.remove(toDelete.id), 'Receipt deleted')) && setToDelete(null)}
              onCancel={() => setToDelete(null)}
            />
          )}
        </>
      }
    >
      <PaymentTable list={list} handlers={handlers} onCreate={() => drawer.openCreate()} />
    </SalesListLayout>
  );
}
