import { useNavigate } from 'react-router-dom';
import ActionTile from '../../../components/ui/ActionTile';
import Card from '../../../components/ui/Card';
import { DASH_PATHS } from '../constants';

/** Shortcuts into the PO → Invoice workflow and purchases. */
export default function QuickActionsCard() {
  const navigate = useNavigate();
  return (
    <Card title="Quick Actions">
      <div className="qa-grid">
        <ActionTile icon="plus" tone="teal" label="Add Customer PO" onClick={() => navigate(`${DASH_PATHS.po}/new`)} />
        <ActionTile icon="receipt" tone="blue" label="Proforma Invoice" onClick={() => navigate(`${DASH_PATHS.pi}/new`)} />
        <ActionTile icon="wallet" tone="purple" label="Record Payment" onClick={() => navigate(`${DASH_PATHS.payment}/new`)} />
        <ActionTile icon="tax" tone="green" label="Sales Invoice" onClick={() => navigate(`${DASH_PATHS.invoice}/new`)} />
        <ActionTile icon="cart" tone="coral" label="Purchase Invoice" onClick={() => navigate(DASH_PATHS.purchase)} />
        <ActionTile icon="bell" tone="orange" label="Invoice Reminders" onClick={() => navigate(DASH_PATHS.reminders)} />
      </div>
    </Card>
  );
}
