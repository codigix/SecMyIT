import Badge from '../../../components/ui/Badge';
import { STATUS_TONE } from '../constants';

/** One badge for every document status, payment status and milestone stage. */
export default function StatusBadge({ status }) {
  if (!status) return null;
  return <Badge tone={STATUS_TONE[status] || 'neutral'}>{status}</Badge>;
}
