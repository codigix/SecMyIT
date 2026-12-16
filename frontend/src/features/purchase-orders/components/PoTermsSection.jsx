import { TextArea } from '../../../components/ui/FormControls';

/** Section 5 — detailed terms & conditions of the PO (payment terms live in section 2, the PO PDF in section 1). */
export default function PoTermsSection({ form }) {
  const { values, errors, setField } = form;
  return (
    <div className="fsection">
      <div className="fsection__title">
        <div>
          <h3>Terms & Conditions</h3>
          <span>Detailed terms printed on the customer’s PO.</span>
        </div>
      </div>
      <TextArea
        label="Terms & Conditions"
        rows={7}
        value={values.terms}
        error={errors.terms}
        onChange={(e) => setField('terms', e.target.value)}
        placeholder="Fee validity, GST, out-of-scope rates, confidentiality, jurisdiction…"
      />
    </div>
  );
}
