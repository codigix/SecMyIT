import { formatCurrency, formatDate } from '../../../utils/format';

/** Read-only billing schedule copied from the customer PO. */
export default function MilestonePreview({ milestones, currency }) {
  if (!milestones?.length) return null;
  return (
    <div className="table-wrap preview-table">
      <table className="table">
        <thead>
          <tr>
            <th>Milestone</th>
            <th style={{ textAlign: 'right' }}>%</th>
            <th style={{ textAlign: 'right' }}>Amount</th>
            <th>Due Date</th>
          </tr>
        </thead>
        <tbody>
          {milestones.map((m) => (
            <tr key={m.id}>
              <td><strong>{m.name}</strong></td>
              <td className="num" style={{ textAlign: 'right' }}>{m.percent}%</td>
              <td className="num" style={{ textAlign: 'right' }}>{formatCurrency(m.amount, currency)}</td>
              <td>{formatDate(m.dueDate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
