import { FormGrid, SelectInput, TextArea, TextInput } from '../../../components/ui/FormControls';
import { todayISO } from '../../../utils/format';
import AttachmentField from '../../sales-shared/components/AttachmentField';
import { CURRENCIES, ENGAGEMENT_TYPES } from '../constants';

const textProps = ({ values, errors, setField }) => (name) => ({
  value: values[name],
  error: errors[name],
  onChange: (e) => setField(name, e.target.value),
});

const Title = ({ title, desc }) => (
  <div className="fsection__title">
    <div>
      <h3>{title}</h3>
      <span>{desc}</span>
    </div>
  </div>
);

/** Section 1 — register the PO received from the customer: who, PO number, dates and the original PDF. */
export function PoLetterSection({ form, lookups }) {
  const { values, errors, selectCustomer, setField } = form;
  const text = textProps(form);
  const customer = lookups.customers.find((c) => c.id === values.customerId);

  return (
    <div className="fsection">
      <Title title="PO Received & Customer PO Information" desc="Register the purchase order received from the customer." />
      <FormGrid cols={4}>
        <SelectInput
          label="Customer Name"
          required
          span={2}
          value={values.customerId}
          error={errors.customerId}
          hint={customer && [customer.industry, customer.city].filter(Boolean).join(' · ')}
          onChange={(e) => selectCustomer(e.target.value)}
          placeholder="Select customer"
          options={lookups.customers
            .filter((c) => c.status !== 'Inactive' || c.id === values.customerId)
            .map((c) => ({ value: c.id, label: [c.name, c.city].filter(Boolean).join(' · ') }))}
        />
        <TextInput label="Customer PO Number" required span={2} placeholder="Enter PO number, e.g. HO/IT/159/2025-26" {...text('customerPoNumber')} />
        <TextInput label="PO Date" required type="date" hint="Date printed on the customer PO" {...text('poDate')} />
        <TextInput label="PO Received Date" required type="date" min={values.poDate} max={todayISO()} hint="Date your company received it" {...text('receivedDate')} />
        <SelectInput
          label="Currency"
          value={values.currency}
          onChange={(e) => setField('currency', e.target.value)}
          options={CURRENCIES.map((c) => ({ value: c, label: c }))}
        />
        <span />
        <AttachmentField
          label="Upload Original Customer PO PDF"
          required
          span={4}
          value={values.attachment}
          error={errors.attachment}
          accept=".pdf,.png,.jpg,.jpeg"
          hint="PDF (or scanned image), up to 2 MB — required to submit the PO"
          onChange={(file) => setField('attachment', file)}
        />
        <TextInput label="Customer Phone Number" type="tel" span={2} inputMode="tel" placeholder="e.g. +91 98765 43210" {...text('customerPhone')} />
        <TextInput label="Customer Email" type="email" span={2} placeholder="e.g. it.manager@customer.com" {...text('customerEmail')} />
      </FormGrid>
    </div>
  );
}

/** Section 2 — engagement, contract period and payment terms. */
export function PoEngagementSection({ form }) {
  const { values, errors, setField } = form;
  const text = textProps(form);

  return (
    <div className="fsection">
      <Title title="Engagement & Contract" desc="Used on every Proforma and Tax Invoice of this PO." />
      <FormGrid cols={4}>
        <TextInput label="Engagement / Project Name" required span={3} placeholder="e.g. Cybersecurity Products – Implementation & 3-Year Support" {...text('engagementName')} />
        <SelectInput
          label="Engagement Type"
          required
          creatable
          value={values.engagementType}
          error={errors.engagementType}
          onChange={(e) => setField('engagementType', e.target.value)}
          placeholder="Select type"
          options={ENGAGEMENT_TYPES.map((t) => ({ value: t, label: t }))}
        />
        <TextInput label="Contract / Service Start" required type="date" {...text('startDate')} />
        <TextInput label="Contract / Service End" required type="date" min={values.startDate} {...text('deliveryDate')} />
        <TextInput label="PO Validity (optional)" type="date" min={values.poDate} {...text('validityDate')} />
        <span />
        <TextArea
          label="Payment Terms"
          required
          span={4}
          rows={4}
          placeholder={'Type the payment terms as printed on the PO, e.g.\n1) 50% advance along with PO\n2) 30% after implementation\n3) 20% on completion, within 15 days of invoice'}
          {...text('paymentTermName')}
        />
      </FormGrid>
    </div>
  );
}
