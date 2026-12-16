import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import Spinner from '../../../components/ui/Spinner';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useDocument } from '../../../hooks/useDocument';
import { proformaInvoiceApi } from '../../../services/api/proformaInvoiceApi';
import { formatCurrency, formatDateTime } from '../../../utils/format';
import AmountSummary from '../../sales-shared/components/AmountSummary';
import DocumentDetailShell from '../../sales-shared/components/DocumentDetailShell';
import DocumentPreview from '../../sales-shared/components/DocumentPreview';
import LinkedDocs from '../../sales-shared/components/LinkedDocs';
import ProgressBar from '../../sales-shared/components/ProgressBar';
import { SALES_PATHS } from '../../sales-shared/constants';
import { openPrint } from '../../sales-shared/utils/print';
import { toProformaDocument } from '../utils/proformaDocument';

function nextStep(pi, can, submit) {
  if (pi.status === 'Draft') return { tone: 'orange', icon: 'file', text: 'Draft proforma. Submit it to make it payable and send it to the customer.', action: { label: 'Submit PI', icon: 'check', onClick: submit } };
  if (pi.status === 'Cancelled') return null;
  if (can.canRecordPayment) return { tone: 'blue', icon: 'wallet', text: `${formatCurrency(pi.balanceAmount, pi.currency)} still to be received on this proforma.`, action: { label: 'Record Payment', icon: 'wallet', to: `${SALES_PATHS.payment}/new?piId=${pi.id}` } };
  if (can.canCreateInvoice) return { tone: 'green', icon: 'tax', text: 'Fully paid. Raise the final sales invoice for this milestone.', action: { label: 'Create Sales Invoice', icon: 'tax', to: `${SALES_PATHS.invoice}/new?piId=${pi.id}` } };
  return { tone: 'green', icon: 'check', text: `Milestone billed and paid — ${pi.salesInvoice?.code} issued.` };
}

export default function PiDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { doc: pi, loading, error, reload } = useDocument(proformaInvoiceApi, id);
  const { busy, run } = useActionRunner(reload);
  const [dialog, setDialog] = useState(null);

  if (error) return <EmptyState icon="alert" title="Proforma invoice not found" message={error} />;
  if (loading && !pi) return <Spinner />;
  if (!pi) return null;

  const can = pi.permissions;
  const money = (v) => formatCurrency(v, pi.currency);
  const submit = () => run(() => proformaInvoiceApi.submit(pi.id), `${pi.code} submitted`);

  return (
    <DocumentDetailShell
      step="pi"
      section={{ label: 'Proforma Invoice', to: SALES_PATHS.pi }}
      doc={pi}
      description={`${pi.customerName} · ${pi.milestoneName} (${pi.milestonePercent}%) · ${pi.soCode}`}
      banner={nextStep(pi, can, submit)}
      actions={
        <>
          {can.canDelete && <Button variant="ghost" icon="trash" onClick={() => setDialog('delete')}>Delete</Button>}
          {can.canCancel && <Button variant="ghost" icon="close" onClick={() => setDialog('cancel')}>Cancel PI</Button>}
          {can.canEdit && <Button icon="edit" onClick={() => navigate(`${SALES_PATHS.pi}/${pi.id}/edit`, { state: { from: `${SALES_PATHS.pi}/${pi.id}` } })}>Edit</Button>}
          <Button icon="printer" onClick={() => openPrint('proforma', pi.id)}>Generate PI PDF</Button>
          {can.canSubmit && <Button variant="primary" icon="check" loading={busy} onClick={submit}>Submit</Button>}
          {can.canSend && <Button variant="primary" icon="send" loading={busy} onClick={() => run(() => proformaInvoiceApi.send(pi.id), `Marked as sent to ${pi.customerName}`)}>Send to Customer</Button>}
        </>
      }
      preview={<DocumentPreview doc={toProformaDocument(pi)} />}
      aside={
        <>
          <Card title="Payment">
            <AmountSummary
              rows={[
                { label: 'PI Amount', value: money(pi.total) },
                { label: 'Received', value: money(pi.receivedAmount), tone: 'green' },
                { label: 'Balance', value: money(pi.balanceAmount), grand: true },
              ]}
            />
            <div className="summary-progress">
              <span className="muted">{pi.paymentStatus}</span>
              <ProgressBar percent={pi.total ? (pi.receivedAmount / pi.total) * 100 : 0} />
            </div>
          </Card>
          <Card title="Document Chain">
            <LinkedDocs
              items={[
                { icon: 'file', label: 'Customer PO', code: pi.poCode, to: `${SALES_PATHS.po}/${pi.poId}` },
                { icon: 'cart', label: 'Sales Order', code: pi.soCode, to: `${SALES_PATHS.so}/${pi.salesOrderId}` },
                { icon: 'receipt', label: 'Proforma Invoice', code: pi.code, status: pi.status },
                { icon: 'wallet', label: 'Payment', code: pi.receivedAmount > 0 ? money(pi.receivedAmount) : null, status: pi.paymentStatus },
                { icon: 'tax', label: 'Sales Invoice', code: pi.salesInvoice?.code, to: pi.salesInvoice && `${SALES_PATHS.invoice}/${pi.salesInvoice.id}`, status: pi.salesInvoice?.status },
              ]}
            />
          </Card>
          <Card title="Quick Actions">
            <div className="side-actions">
              <Button icon="wallet" disabled={!can.canRecordPayment} onClick={() => navigate(`${SALES_PATHS.payment}/new?piId=${pi.id}`)}>Record Payment</Button>
              <Button icon="tax" disabled={!can.canCreateInvoice} onClick={() => navigate(`${SALES_PATHS.invoice}/new?piId=${pi.id}`)}>Create Sales Invoice</Button>
              {pi.sentAt && <span className="muted">Sent {formatDateTime(pi.sentAt)}</span>}
            </div>
          </Card>
        </>
      }
    >
      {dialog && (
        <ConfirmDialog
          open
          title={dialog === 'delete' ? 'Delete proforma invoice?' : 'Cancel proforma invoice?'}
          message={`${pi.code} will be ${dialog === 'delete' ? 'removed' : 'cancelled'} and the ${pi.milestoneName} milestone becomes pending again.`}
          confirmLabel={dialog === 'delete' ? 'Delete' : 'Cancel PI'}
          loading={busy}
          onConfirm={async () => {
            const ok = await run(() => (dialog === 'delete' ? proformaInvoiceApi.remove(pi.id) : proformaInvoiceApi.cancel(pi.id)), dialog === 'delete' ? 'Proforma invoice deleted' : 'Proforma invoice cancelled');
            if (ok) (dialog === 'delete' ? navigate(SALES_PATHS.pi) : setDialog(null));
          }}
          onCancel={() => setDialog(null)}
        />
      )}
    </DocumentDetailShell>
  );
}
