/** Shared table for milestone documents (proforma + tax invoice): one billed line with SAC and service scope. */
export const MILESTONE_COLUMNS = [
  { key: 'no', label: '#' },
  { key: 'description', label: 'Description of Services' },
  { key: 'sac', label: 'SAC' },
  { key: 'taxable', label: 'Taxable Value', align: 'right', money: true },
  { key: 'gstRate', label: 'GST %', align: 'right' },
  { key: 'gst', label: 'GST', align: 'right', money: true },
  { key: 'amount', label: 'Amount', align: 'right', money: true },
];

/** Engagement, milestone and the services in scope. */
export const milestoneDescription = (doc) => {
  const title = `${doc.engagementName || `Customer PO ${doc.customerPoNumber}`} — ${doc.milestoneName} (${doc.milestonePercent}%)`;
  const scope = (doc.serviceLines || []).join(' · ');
  return { title, scope };
};

export const milestoneRow = (doc, { taxable, description }) => {
  const { title, scope } = milestoneDescription(doc);
  return {
    no: 1,
    description: (
      <span className="paper__desc">
        <b>{description || title}</b>
        {scope && <small>Scope: {scope}</small>}
      </span>
    ),
    sac: doc.sacCodes || '—',
    taxable,
    gstRate: `${doc.taxPercent}%`,
    gst: doc.taxAmount,
    amount: doc.total,
  };
};
