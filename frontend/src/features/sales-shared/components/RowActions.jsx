import Button from '../../../components/ui/Button';

/**
 * Icon buttons for a table row. actions: [{ icon, label, onClick, danger?, primary?, hidden? }]
 * Clicks never trigger the row's own onClick.
 */
export default function RowActions({ actions }) {
  return (
    <div className="row-actions">
      {actions
        .filter((a) => !a.hidden)
        .map((a) => (
          <Button
            key={a.label}
            variant="ghost"
            iconOnly
            icon={a.icon}
            title={a.label}
            aria-label={a.label}
            className={a.danger ? 'row-actions__danger' : a.primary ? 'row-actions__primary' : ''}
            onClick={(e) => {
              e.stopPropagation();
              a.onClick();
            }}
          />
        ))}
    </div>
  );
}
