import Button from '../../../components/ui/Button';
import { FormGrid, SelectInput, TextInput } from '../../../components/ui/FormControls';
import Modal from '../../../components/ui/Modal';
import { useAsync } from '../../../hooks/useAsync';
import { useForm } from '../../../hooks/useForm';
import { bankAccountApi } from '../../../services/api/lookupApi';
import { formatCurrency, formatDate } from '../../../utils/format';
import { PAYMENT_MODES, emptyPayment, validatePayment } from '../utils/purchaseInvoiceForm';

/** Record money paid to the vendor against one purchase invoice. */
export default function BillPaymentModal({ bill, busy, onSave, onClose }) {
  const banks = useAsync(() => bankAccountApi.list(), []);
  const { values, errors, setField, setErrors, validate } = useForm(emptyPayment(bill));
  const field = (name) => ({ value: values[name], error: errors[name], onChange: (e) => setField(name, e.target.value) });
  const cash = values.mode === 'Cash';

  const submit = () => {
    if (!validate((v) => validatePayment(v, bill))) return;
    onSave(bill, { ...values, bankAccountId: cash ? '' : values.bankAccountId }, setErrors);
  };

  return (
    <Modal
      open
      size="md"
      title={`Record Payment · ${bill.code}`}
      subtitle={`${bill.vendorName} · due ${formatDate(bill.dueDate)} · balance ${formatCurrency(bill.balance, 'INR')}`}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon="check" loading={busy} onClick={submit}>Record Payment</Button>
        </>
      }
    >
      <FormGrid cols={2}>
        <TextInput label="Payment Date" required type="date" min={bill.billDate} {...field('paymentDate')} />
        <TextInput label="Amount Paid" required type="number" min="0" step="any" {...field('amount')} />
        <SelectInput label="Payment Mode" required options={PAYMENT_MODES.map((m) => ({ value: m, label: m }))} {...field('mode')} />
        <SelectInput
          label="Paid From (Bank)"
          required={!cash}
          disabled={cash}
          placeholder={cash ? 'Not needed for cash' : 'Select bank account'}
          options={(banks.data || []).filter((b) => b.status !== 'Inactive').map((b) => ({ value: b.id, label: `${b.bankName} · ${b.accountMasked}` }))}
          {...field('bankAccountId')}
        />
        <TextInput label="Transaction Ref. / Cheque No." required={!cash} span={2} placeholder="UTR / NEFT / cheque number" {...field('referenceNo')} />
        <TextInput label="Remarks" span={2} {...field('remarks')} />
      </FormGrid>
    </Modal>
  );
}
