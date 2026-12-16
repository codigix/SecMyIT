import ConfirmDialog from '../../../components/ui/ConfirmDialog';

export default function PoDeleteDialog({ po, busy, onConfirm, onCancel }) {
  return (
    <ConfirmDialog
      open
      title="Delete customer PO?"
      message={`${po.code} (${[po.customerName, po.customerPoNumber].filter(Boolean).join(' · ')}) and its history will be permanently removed.`}
      confirmLabel="Delete"
      loading={busy}
      onConfirm={() => onConfirm(po.id)}
      onCancel={onCancel}
    />
  );
}
