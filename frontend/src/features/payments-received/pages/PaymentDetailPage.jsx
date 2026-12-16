import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import Spinner from '../../../components/ui/Spinner';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useDocument } from '../../../hooks/useDocument';
import { paymentReceivedApi } from '../../../services/api/paymentReceivedApi';
import { formatCurrency } from '../../../utils/format';
import AmountSummary from '../../sales-shared/components/AmountSummary';
import { AttachmentLink } from '../../sales-shared/components/AttachmentField';
import DocumentDetailShell from '../../sales-shared/components/DocumentDetailShell';
import DocumentPreview from '../../sales-shared/components/DocumentPreview';
import Facts from '../../sales-shared/components/Facts';
import LinkedDocs from '../../sales-shared/components/LinkedDocs';
import { SALES_PATHS } from '../../sales-shared/constants';
import { openPrint } from '../../sales-shared/utils/print';
import { toReceiptDocument } from '../utils/receiptDocument';

function nextStep(r, confirm) {
  if (r.status === 'Draft') return { tone: 'orange', icon: 'wallet', text: 'Draft receipt — it does not count against the invoice until confirmed.', action: { label: 'Confirm Receipt', icon: 'check', onClick: confirm } };
  if (r.status !== 'Confirmed') return null;
  if (r.remainingAmount > 0) return { tone: 'blue', icon: 'wallet', text: `${formatCurrency(r.remainingAmount, r.currency)} still pending on ${r.piCode}.`, action: { label: 'Record Next Payment', icon: 'plus', to: `${SALES_PATHS.payment}/new?piId=${r.piId}` } };
  return { tone: 'green', icon: 'check', text: `${r.piCode} is fully paid. Raise the sales invoice if not done yet.`, action: { label: 'Open Proforma', icon: 'arrowRight', to: `${SALES_PATHS.pi}/${r.piId}` } };
}

export default function PaymentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { doc: r, loading, error, reload } = useDocument(paymentReceivedApi, id);
  const { busy, run } = useActionRunner(reload);
  const [dialog, setDialog] = useState(null);

  if (error) return <EmptyState icon="alert" title="Receipt not found" message={error} />;
  if (loading && !r) return <Spinner />;
  if (!r) return null;

  const can = r.permissions;
  const money = (v) => formatCurrency(v, r.currency);
  const confirm = () => run(() => paymentReceivedApi.confirm(r.id), `${r.code} confirmed`);

  return (
    <DocumentDetailShell
      step="payment"
      section={{ label: 'Payment Received', to: SALES_PATHS.payment }}
      doc={r}
      description={`${r.customerName} · ${r.piCode} · ${r.mode}${r.referenceNo ? ` ${r.referenceNo}` : ''}`}
      banner={nextStep(r, confirm)}
      actions={
        <>
          {can.canDelete && <Button variant="ghost" icon="trash" onClick={() => setDialog('delete')}>Delete</Button>}
          {can.canCancel && <Button variant="ghost" icon="close" onClick={() => setDialog('cancel')}>Cancel Receipt</Button>}
          {can.canEdit && <Button icon="edit" onClick={() => navigate(`${SALES_PATHS.payment}/${r.id}/edit`, { state: { from: `${SALES_PATHS.payment}/${r.id}` } })}>Edit</Button>}
          <Button icon="printer" onClick={() => openPrint('receipt', r.id)}>Print Receipt</Button>
          {can.canConfirm && <Button variant="primary" icon="check" loading={busy} onClick={confirm}>Confirm Receipt</Button>}
        </>
      }
      preview={<DocumentPreview doc={toReceiptDocument(r)} />}
      aside={
        <>
          <Card title="Amounts">
            <AmountSummary
              rows={[
                { label: 'Invoice Amount', value: money(r.invoiceAmount) },
                { label: 'Previous Received', value: money(r.previousReceived) },
                { label: 'This Receipt', value: money(r.amount), tone: 'green' },
                { label: 'Remaining on PI', value: money(r.remainingAmount), grand: true },
              ]}
            />
          </Card>
          <Card title="Payment Details">
            <Facts
              cols={2}
              items={[
                { label: 'Mode', value: r.mode },
                { label: 'Type', value: `${r.paymentType} payment` },
                { label: 'Bank Account', value: r.bankAccountName || 'Cash', wide: true },
                { label: 'Reference', value: r.referenceNo, wide: true },
                { label: 'Payment Proof', value: <AttachmentLink file={r.proof} />, wide: true },
              ]}
            />
          </Card>
          <Card title="Document Chain">
            <LinkedDocs
              items={[
                { icon: 'file', label: 'Customer PO', code: r.poCode, to: `${SALES_PATHS.po}/${r.poId}` },
                { icon: 'cart', label: 'Sales Order', code: r.soCode, to: `${SALES_PATHS.so}/${r.salesOrderId}` },
                { icon: 'receipt', label: 'Proforma Invoice', code: r.piCode, to: `${SALES_PATHS.pi}/${r.piId}` },
                { icon: 'wallet', label: 'Receipt', code: r.code, status: r.status },
              ]}
            />
          </Card>
        </>
      }
    >
      {dialog && (
        <ConfirmDialog
          open
          title={dialog === 'delete' ? 'Delete receipt?' : 'Cancel receipt?'}
          message={dialog === 'delete' ? `${r.code} will be removed.` : `${money(r.amount)} will be reversed on ${r.piCode}. The milestone and sales order are updated automatically.`}
          confirmLabel={dialog === 'delete' ? 'Delete' : 'Cancel Receipt'}
          loading={busy}
          onConfirm={async () => {
            const ok = await run(() => (dialog === 'delete' ? paymentReceivedApi.remove(r.id) : paymentReceivedApi.cancel(r.id)), dialog === 'delete' ? 'Receipt deleted' : 'Receipt cancelled');
            if (ok) (dialog === 'delete' ? navigate(SALES_PATHS.payment) : setDialog(null));
          }}
          onCancel={() => setDialog(null)}
        />
      )}
    </DocumentDetailShell>
  );
}
