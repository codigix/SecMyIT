import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import { FormGrid, SelectInput, TextArea, TextInput } from '../../../components/ui/FormControls';
import { useForm } from '../../../hooks/useForm';
import { formatMoney } from '../../../utils/format';
import { GST_STATE, INDUSTRIES, STATES, customerToForm, emptyCustomer, suggestCode, toPayload, validateCustomer } from '../utils/customerForm';

const opts = (list) => list.map((x) => ({ value: x, label: x }));

const Section = ({ n, title, desc }) => (
  <div className="fsection__title cust-section">
    <span className="cust-section__num">{n}</span>
    <div>
      <h3>{title}</h3>
      <span>{desc}</span>
    </div>
  </div>
);

/** Add / edit a customer. Mount only when open. */
export default function CustomerFormDrawer({ customer, industries, busy, onSave, onClose }) {
  const { values, errors, setField, patch, setErrors, validate } = useForm(customer ? customerToForm(customer) : emptyCustomer());
  const field = (name) => ({ value: values[name], error: errors[name], onChange: (e) => setField(name, e.target.value) });

  // Typing the name suggests a short code until the user edits the code.
  const setName = (name) => {
    const autoCode = !values.code || values.code === suggestCode(values.name);
    patch({ name, ...(autoCode && !customer ? { code: suggestCode(name) } : {}) });
    setErrors((e) => ({ ...e, name: undefined, code: undefined }));
  };

  // A valid GSTIN fills PAN and State.
  const setGstin = (raw) => {
    const gstin = raw.toUpperCase().replace(/\s/g, '');
    const fills = gstin.length === 15 ? { pan: values.pan || gstin.slice(2, 12), state: values.state || GST_STATE[gstin.slice(0, 2)] || '' } : {};
    patch({ gstin, ...fills });
    setErrors((e) => ({ ...e, gstin: undefined }));
  };

  const submit = () => {
    if (!validate(validateCustomer)) return;
    onSave(customer?.id || null, toPayload(values), setErrors);
  };

  return (
    <Drawer
      width={780}
      title={customer ? `Edit ${customer.name}` : 'Add Customer'}
      subtitle={
        customer
          ? `${customer.business.poCount} PO(s) · ${formatMoney(customer.business.poValue)} · outstanding ${formatMoney(customer.business.outstanding)}`
          : 'Customer master: used on Customer POs, proforma invoices, receipts and sales invoices'
      }
      onClose={onClose}
      footer={
        <>
          <Button className="btn--grow" onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon="check" loading={busy} onClick={submit}>{customer ? 'Save Changes' : 'Add Customer'}</Button>
        </>
      }
    >
      <div className="dform">
        <Section n={1} title="Customer Details" desc="Legal name as on the customer's PO and GST registration." />
        <FormGrid cols={4}>
          <TextInput label="Customer Name" required span={3} placeholder="e.g. Prerana Co-op Bank Ltd" value={values.name} error={errors.name} onChange={(e) => setName(e.target.value)} />
          <TextInput label="Short Code" required maxLength={10} placeholder="PCB" hint="Used in lists" {...field('code')} onChange={(e) => setField('code', e.target.value.toUpperCase())} />
          <SelectInput label="Industry" creatable span={2} placeholder="Search or type" options={opts([...new Set([...INDUSTRIES, ...industries])])} {...field('industry')} />
          <SelectInput label="Status" options={opts(['Active', 'Inactive'])} hint="Inactive customers are hidden on new POs" {...field('status')} />
          <span />
        </FormGrid>

        <Section n={2} title="Contact Person" desc="Phone and email are filled into new Customer POs automatically." />
        <FormGrid cols={4}>
          <TextInput label="Contact Person" span={2} placeholder="e.g. Mr. R. Kulkarni" {...field('contactPerson')} />
          <TextInput label="Designation" span={2} placeholder="e.g. IT Manager" {...field('designation')} />
          <TextInput label="Phone Number" type="tel" inputMode="tel" span={2} placeholder="+91 98765 43210" {...field('phone')} />
          <TextInput label="Email" type="email" span={2} placeholder="it.manager@customer.com" {...field('email')} />
          <TextInput label="Accounts / Billing Email" type="email" span={2} placeholder="accounts@customer.com" hint="Where invoices are sent" {...field('accountsEmail')} />
        </FormGrid>

        <Section n={3} title="Tax & Billing Address" desc="Printed on proforma invoices, receipts and sales invoices." />
        <FormGrid cols={4}>
          <TextInput label="GSTIN" maxLength={15} span={2} placeholder="27ABCDE1234F1Z5" hint="Fills PAN and State" value={values.gstin} error={errors.gstin} onChange={(e) => setGstin(e.target.value)} />
          <TextInput label="PAN" maxLength={10} span={2} placeholder="ABCDE1234F" {...field('pan')} onChange={(e) => setField('pan', e.target.value.toUpperCase())} />
          <TextArea label="Billing Address" span={4} rows={2} placeholder="Building, street, area" {...field('address')} />
          <TextInput label="City" placeholder="Pune" {...field('city')} />
          <SelectInput label="State" creatable placeholder="Search state" options={opts(STATES)} {...field('state')} />
          <TextInput label="PIN Code" inputMode="numeric" maxLength={6} placeholder="411033" {...field('pincode')} />
          <span />
        </FormGrid>

        <Section n={4} title="Payment Terms" desc="Default credit period for proforma invoices of this customer." />
        <FormGrid cols={4}>
          <TextInput label="Credit Days" type="number" min="0" max="365" hint="PI due date = PI date + credit days" {...field('creditDays')} />
          <TextInput label="Payment Terms" span={3} placeholder="e.g. 100% within 15 days of invoice" {...field('paymentTerms')} />
          <TextArea label="Notes" span={4} rows={2} {...field('notes')} />
        </FormGrid>
      </div>
    </Drawer>
  );
}
