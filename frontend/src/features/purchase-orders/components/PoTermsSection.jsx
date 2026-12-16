import { TextArea } from '../../../components/ui/FormControls';
import AttachmentField from '../../sales-shared/components/AttachmentField';

/** Terms & conditions + the customer's signed PO (PDF). */
export default function PoTermsSection({ form }) {
  const { values, errors, setField } = form;
  return (
    <div className="fsection">
      <div className="fsection__title">
        <div>
          <h3>Terms & Attachment</h3>
          <span>Terms printed on the PO and a copy of the signed PO.</span>
        </div>
      </div>
      <div className="po-terms">
        <TextArea
          label="Terms & Conditions"
          rows={6}
          value={values.terms}
          error={errors.terms}
          onChange={(e) => setField('terms', e.target.value)}
          placeholder="Fee validity, GST, out-of-scope rates, confidentiality, jurisdiction…"
        />
        <AttachmentField
          label="Attach Customer PO PDF"
          value={values.attachment}
          error={errors.attachment}
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={(file) => setField('attachment', file)}
        />
      </div>
    </div>
  );
}
