import { useNavigate } from 'react-router-dom';
import ActionTile from '../../../components/ui/ActionTile';
import Card from '../../../components/ui/Card';
import { SALES_PATHS } from '../../sales-shared/constants';

/** Shortcuts into the sales workflow. */
export default function QuickActionsCard() {
  const navigate = useNavigate();
  return (
    <Card title="Quick Actions">
      <div className="qa-grid">
        <ActionTile icon="plus" tone="teal" label="Add Customer PO" onClick={() => navigate(`${SALES_PATHS.po}/new`)} />
        <ActionTile icon="receipt" tone="blue" label="Proforma Invoice" onClick={() => navigate(`${SALES_PATHS.pi}/new`)} />
        <ActionTile icon="wallet" tone="purple" label="Record Payment" onClick={() => navigate(`${SALES_PATHS.payment}/new`)} />
        <ActionTile icon="bell" tone="orange" label="Invoice Reminders" onClick={() => navigate(SALES_PATHS.reminders)} />
      </div>
    </Card>
  );
}
