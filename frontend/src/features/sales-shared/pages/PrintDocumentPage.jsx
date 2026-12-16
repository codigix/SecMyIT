import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import Spinner from '../../../components/ui/Spinner';
import { useDocument } from '../../../hooks/useDocument';
import { paymentReceivedApi } from '../../../services/api/paymentReceivedApi';
import { proformaInvoiceApi } from '../../../services/api/proformaInvoiceApi';
import { salesInvoiceApi } from '../../../services/api/salesInvoiceApi';
import { toInvoiceDocument } from '../../sales-invoices/utils/invoiceDocument';
import { toReceiptDocument } from '../../payments-received/utils/receiptDocument';
import { toProformaDocument } from '../../proforma-invoices/utils/proformaDocument';
import DocumentPreview from '../components/DocumentPreview';
import '../print.css';

const TYPES = {
  proforma: { api: proformaInvoiceApi, toDocument: toProformaDocument },
  receipt: { api: paymentReceivedApi, toDocument: toReceiptDocument },
  invoice: { api: salesInvoiceApi, toDocument: toInvoiceDocument },
};

/** /print/:type/:id — clean page that opens the browser's print dialog (Save as PDF). */
export default function PrintDocumentPage() {
  const { type, id } = useParams();
  const config = TYPES[type] || TYPES.proforma;
  const { doc, loading, error } = useDocument(config.api, id);

  useEffect(() => {
    if (!doc) return undefined;
    document.title = `${doc.code} – ${doc.customerName}`;
    const timer = setTimeout(() => window.print(), 400);
    return () => clearTimeout(timer);
  }, [doc]);

  if (!TYPES[type]) return <EmptyState icon="alert" title="Unknown document type" />;
  if (error) return <EmptyState icon="alert" title="Document not found" message={error} />;
  if (loading || !doc) return <Spinner label="Preparing document…" />;

  return (
    <div className="print-page">
      <div className="print-page__bar">
        <span>Use <b>Save as PDF</b> in the print dialog to download.</span>
        <Button variant="primary" icon="printer" onClick={() => window.print()}>Print / Save PDF</Button>
      </div>
      <DocumentPreview doc={config.toDocument(doc)} />
    </div>
  );
}
