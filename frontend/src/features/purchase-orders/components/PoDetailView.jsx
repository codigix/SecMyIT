import Card from '../../../components/ui/Card';
import DataTable from '../../../components/ui/DataTable';
import { formatCurrency, formatDate } from '../../../utils/format';
import AmountSummary from '../../sales-shared/components/AmountSummary';
import { AttachmentLink } from '../../sales-shared/components/AttachmentField';
import Facts from '../../sales-shared/components/Facts';
import LinkedDocs from '../../sales-shared/components/LinkedDocs';
import MilestoneTracker from '../../sales-shared/components/MilestoneTracker';
import ProgressBar from '../../sales-shared/components/ProgressBar';
import Timeline from '../../sales-shared/components/Timeline';
import { SALES_PATHS } from '../../sales-shared/constants';

/** Read-only body of the Customer PO page: details, milestones, items, money, chain, history. */
export default function PoDetailView({ po }) {
  const money = (v) => formatCurrency(v, po.currency);
  const count = (pick) => po.milestones.filter(pick).length;
  const total = po.milestones.length;

  const breakup = po.pricingMode === 'breakup';
  const sum = (k) => po.items.reduce((s, i) => s + (Number(i[k]) || 0), 0);
  const itemColumns = [
    { key: 'no', header: '#', render: (i) => po.items.indexOf(i) + 1 },
    {
      key: 'description',
      header: 'Item',
      className: 'wrap',
      render: (i) => (
        <div className="svc-name">
          <strong>{i.description}</strong>
          {(i.oem || i.coverage) && <small>{[i.oem, i.coverage].filter(Boolean).join(' · ')}</small>}
        </div>
      ),
    },
    { key: 'sac', header: 'SAC', render: (i) => i.sac || '—' },
    { key: 'quantity', header: 'Qty', align: 'right', render: (i) => `${i.quantity} ${i.unit}` },
    { key: 'termYears', header: 'Term', align: 'right', render: (i) => (i.termYears ? `${i.termYears} yr` : '—') },
    ...(breakup
      ? [
          { key: 'productCost', header: 'Product (A)', align: 'right', render: (i) => <span className="num">{money(i.productCost)}</span> },
          { key: 'otcCost', header: 'OTC (B)', align: 'right', render: (i) => <span className="num">{money(i.otcCost)}</span> },
          { key: 'supportCost', header: 'Support (C)', align: 'right', render: (i) => <span className="num">{money(i.supportCost)}</span> },
          { key: 'amount', header: 'Total (A+B+C)', align: 'right', render: (i) => <strong className="num">{money(i.amount)}</strong> },
        ]
      : [
          { key: 'unitPrice', header: 'Rate', align: 'right', render: (i) => <span className="num">{money(i.unitPrice)}</span> },
          { key: 'amount', header: 'Amount', align: 'right', render: (i) => <strong className="num">{money(i.amount)}</strong> },
        ]),
    { key: 'taxAmount', header: `GST`, align: 'right', render: (i) => <span className="num">{money(i.taxAmount)}</span> },
    { key: 'lineTotal', header: 'Total with GST', align: 'right', render: (i) => <strong className="num">{money(i.lineTotal)}</strong> },
  ];
  return (
    <div className="detail-layout">
      <div className="stack">
        <Card title="PO Information">
          <Facts
            items={[
              { label: 'Customer Name', value: po.customerName },
              { label: 'Customer PO Ref. No.', value: po.customerPoNumber },
              { label: 'Engagement', value: po.engagementName },
              { label: 'Engagement Type', value: po.engagementType },
              { label: 'PO Date', value: formatDate(po.poDate) },
              { label: 'Contract Period', value: `${formatDate(po.startDate || po.poDate)} → ${formatDate(po.deliveryDate)}` },
              { label: 'Payment Terms', value: po.paymentTermName },
              { label: 'Currency', value: po.currency },
              { label: 'Customer PO PDF', value: <AttachmentLink file={po.attachment} /> },
            ]}
          />
          {po.subject && <p className="po-subject"><b>Subject:</b> {po.subject}</p>}
          {(po.references || po.customerContact) && (
            <div className="po-letter">
              {po.references && (
                <div>
                  <small>References</small>
                  <p className="pre-line">{po.references}</p>
                </div>
              )}
              {po.customerContact && (
                <div>
                  <small>Customer Contact</small>
                  <p className="pre-line">{po.customerContact}</p>
                </div>
              )}
            </div>
          )}
          {po.notes && <p className="note-box">{po.notes}</p>}
        </Card>

        <Card title="Items / Services" subtitle={breakup ? `${po.items.length} items · Product (A) ${money(sum('productCost'))} + OTC (B) ${money(sum('otcCost'))} + Support (C) ${money(sum('supportCost'))}` : `${po.items.length} service line(s)`} flush>
          <DataTable columns={itemColumns} rows={po.items} />
        </Card>

        <Card title="Billing Milestones" subtitle={`${po.milestones.length} milestones · Proforma → Payment → Tax Invoice for each`} flush>
          <MilestoneTracker po={po} milestones={po.milestones} showActions={po.status !== 'Cancelled'} />
        </Card>

        {po.terms && (
          <Card title="Terms & Conditions">
            <p className="pre-line">{po.terms}</p>
          </Card>
        )}
      </div>

      <div className="stack">
        <Card title="PO Summary">
          <AmountSummary
            rows={[
              { label: breakup ? 'Total Cost (A+B+C)' : 'PO Amount', value: money(po.subtotal) },
              { label: 'Tax / GST', value: money(po.taxTotal) },
              { label: 'Invoiced', value: money(po.invoicedAmount) },
              { label: 'Received', value: money(po.amountReceived), tone: 'green' },
              { label: 'Overdue', value: money(po.overdueAmount), tone: po.overdueAmount > 0 ? 'coral' : undefined },
              { label: 'Total PO Amount', value: money(po.total), grand: true },
            ]}
          />
          <div className="summary-progress">
            <span className="muted">Billing progress</span>
            <ProgressBar percent={po.billingPercent} />
          </div>
        </Card>

        <Card title="Document Chain">
          <LinkedDocs
            items={[
              { icon: 'file', label: 'Customer PO', code: po.code, status: po.status },
              { icon: 'cart', label: 'Sales Order', code: po.salesOrder?.code, to: po.salesOrder && `${SALES_PATHS.so}/${po.salesOrder.id}`, status: po.salesOrder?.status },
              { icon: 'receipt', label: 'Proforma Invoices', code: count((m) => m.pi) ? `${count((m) => m.pi)} of ${total} raised` : null },
              { icon: 'wallet', label: 'Payments', code: count((m) => m.received > 0) ? `${count((m) => m.balance === 0)} of ${total} fully paid` : null },
              { icon: 'tax', label: 'Sales Invoices', code: count((m) => m.invoice) ? `${count((m) => m.invoice)} of ${total} issued` : null },
            ]}
          />
        </Card>

        <Card title="PO Timeline" subtitle={`${po.tracking.length} updates`}>
          <Timeline events={po.tracking} />
        </Card>
      </div>
    </div>
  );
}
