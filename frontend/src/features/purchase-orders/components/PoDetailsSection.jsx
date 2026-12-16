import { FormGrid, SelectInput, TextArea, TextInput } from '../../../components/ui/FormControls';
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

/** Section 1 — header of the customer's PO letter. */
export function PoLetterSection({ form, lookups }) {
  const { values, errors, selectCustomer, setField } = form;
  const text = textProps(form);
  const customer = lookups.customers.find((c) => c.id === values.customerId);

  return (
    <div className="fsection">
      <Title title="Customer PO Information" desc="Enter exactly as printed on the customer’s purchase order." />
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
          options={lookups.customers.map((c) => ({ value: c.id, label: `${c.name} · ${c.city}` }))}
        />
        <TextInput label="Customer PO Ref. No." required placeholder="e.g. HO/IT/159/2025-26" {...text('customerPoNumber')} />
        <TextInput label="PO Date" required type="date" {...text('poDate')} />
        <SelectInput
          label="Currency"
          value={values.currency}
          onChange={(e) => setField('currency', e.target.value)}
          options={CURRENCIES.map((c) => ({ value: c, label: c }))}
        />
        <TextInput label="Subject" span={3} placeholder="e.g. Purchase Order for Cybersecurity Product implementation, configuration and support" {...text('subject')} />
        <TextArea label="References" span={4} rows={2} placeholder={'e.g. 1) Revised quotation dt. 20.10.2025\n2) Meeting at head office on 18.10.2025'} {...text('references')} />
      </FormGrid>
    </div>
  );
}

/** Section 2 — engagement, contract period, payment terms and contact. */
export function PoEngagementSection({ form, lookups }) {
  const { values, errors, setField, selectPaymentTerm } = form;
  const text = textProps(form);

  return (
    <div className="fsection">
      <Title title="Engagement & Contract" desc="Used on every Sales Order, Proforma and Tax Invoice of this PO." />
      <FormGrid cols={4}>
        <TextInput label="Engagement / Project Name" required span={2} placeholder="e.g. Cybersecurity Products – Implementation & 3-Year Support" {...text('engagementName')} />
        <SelectInput
          label="Engagement Type"
          required
          value={values.engagementType}
          error={errors.engagementType}
          onChange={(e) => setField('engagementType', e.target.value)}
          placeholder="Select type"
          options={ENGAGEMENT_TYPES.map((t) => ({ value: t, label: t }))}
        />
        <SelectInput
          label="Payment Terms"
          required
          value={values.paymentTermId}
          error={errors.paymentTermId}
          hint="Template fills % milestones"
          onChange={(e) => selectPaymentTerm(e.target.value)}
          placeholder="Select payment terms"
          options={lookups.paymentTerms.map((t) => ({ value: t.id, label: t.name }))}
        />
        <TextInput label="Contract / Service Start" required type="date" {...text('startDate')} />
        <TextInput label="Contract / Service End" required type="date" min={values.startDate} {...text('deliveryDate')} />
        <TextInput label="PO Validity (optional)" type="date" min={values.poDate} {...text('validityDate')} />
        <span />
        <TextArea label="Customer Contact (Kind Attn.)" span={4} rows={2} placeholder="Name, designation, mobile, email" {...text('customerContact')} />
      </FormGrid>
    </div>
  );
}
