import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import { FormGrid, SelectInput, TextArea, TextInput } from '../../../components/ui/FormControls';
import { useForm } from '../../../hooks/useForm';
import { formatCurrency, formatDate } from '../../../utils/format';
import { TAX_RATES } from '../../purchase-orders/constants';
import AmountSummary from '../../sales-shared/components/AmountSummary';
import { BILL_CATEGORIES, billToForm, billTotals, emptyBill, validateBill } from '../utils/purchaseInvoiceForm';

const opts = (list) => list.map((x) => ({ value: x, label: x }));

/** Add / edit a vendor bill. Payments already made are listed and can be removed. */
export default function PurchaseInvoiceFormDrawer({ bill, vendors, categories, busy, onSave, onRemovePayment, onClose }) {
  const { values, errors, setField, setErrors, validate } = useForm(bill ? billToForm(bill) : emptyBill());
  const t = billTotals(values);
  const field = (name) => ({ value: values[name], error: errors[name], onChange: (e) => setField(name, e.target.value) });
  const allCategories = [...new Set([...BILL_CATEGORIES, ...categories])];

  const submit = () => {
    if (!validate(validateBill)) return;
    onSave(bill?.id || null, { ...values, vendorGstin: values.vendorGstin.toUpperCase() }, setErrors);
  };

  return (
    <Drawer
      width={720}
      title={bill ? `Edit ${bill.code}` : 'Add Purchase Invoice'}
      subtitle={bill ? `${bill.vendorName} · vendor inv. ${bill.billNo}` : 'Vendor / supplier bill: counts towards Amount Payable until paid'}
      onClose={onClose}
      footer={
        <>
          <Button className="btn--grow" onClick={onClose}>Cancel</Button>
          <span className="drawer-total">Total <b className="num">{formatCurrency(t.total, 'INR')}</b></span>
          <Button variant="primary" icon="check" loading={busy} onClick={submit}>{bill ? 'Save Changes' : 'Add Purchase Invoice'}</Button>
        </>
      }
    >
      <div className="dform">
        <FormGrid cols={2}>
          <SelectInput label="Vendor / Supplier" required creatable span={2} placeholder="Search or type the vendor name" options={opts(vendors)} {...field('vendorName')} />
          <TextInput label="Vendor GSTIN" maxLength={15} placeholder="27ABCDE1234F1Z5" {...field('vendorGstin')} />
          <SelectInput label="Expense Category" creatable placeholder="Search or type" options={opts(allCategories)} {...field('category')} />
          <TextInput label="Vendor Invoice No." required placeholder="As printed on the bill" {...field('billNo')} />
          <TextInput label="Invoice Date" required type="date" {...field('billDate')} />
          <TextInput label="Payment Due Date" required type="date" min={values.billDate} {...field('dueDate')} />
          <span />
        </FormGrid>

        <div className="form-split">
          <FormGrid cols={2}>
            <TextInput label="Taxable Amount" required type="number" min="0" step="any" {...field('amount')} />
            <SelectInput label="GST %" creatable options={TAX_RATES.map((r) => ({ value: r, label: `${r}%` }))} {...field('taxPercent')} />
            <TextArea label="Description" span={2} rows={2} placeholder="What was purchased" {...field('description')} />
            <TextArea label="Notes" span={2} rows={2} {...field('notes')} />
          </FormGrid>
          <AmountSummary
            rows={[
              { label: 'Taxable Amount', value: formatCurrency(t.amount, 'INR') },
              { label: 'GST', value: formatCurrency(t.tax, 'INR') },
              { label: 'Total Payable', value: formatCurrency(t.total, 'INR'), grand: true },
            ]}
          />
        </div>

        {bill?.payments?.length > 0 && (
          <>
            <div className="fsection__title">
              <div>
                <h3>Payments Made</h3>
                <span>Paid {formatCurrency(bill.paid, 'INR')} · balance {formatCurrency(bill.balance, 'INR')}</span>
              </div>
            </div>
            <ul className="bill-payments">
              {bill.payments.map((p) => (
                <li key={p.id}>
                  <div>
                    <strong className="num">{formatCurrency(p.amount, 'INR')}</strong>
                    <small>{[formatDate(p.paymentDate), p.mode, p.bankAccountName, p.referenceNo].filter(Boolean).join(' · ')}</small>
                  </div>
                  <Button size="sm" variant="ghost" icon="trash" loading={busy} onClick={() => onRemovePayment(bill, p)}>Remove</Button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Drawer>
  );
}
