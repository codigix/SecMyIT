import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { FormGrid, TextInput } from '../../../components/ui/FormControls';
import Modal from '../../../components/ui/Modal';
import PageHeader from '../../../components/ui/PageHeader';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useAsync } from '../../../hooks/useAsync';
import { useForm } from '../../../hooks/useForm';
import { bankAccountApi } from '../../../services/api/lookupApi';
import { formatCurrency, formatDate, formatMoney, todayISO } from '../../../utils/format';
import KpiStrip from '../../sales-shared/components/KpiStrip';
import '../../sales-shared/sales.css';

const inr = (v) => formatCurrency(v, 'INR');

function OpeningBalanceModal({ account, busy, onSave, onClose }) {
  const { values, errors, setField, setErrors, validate } = useForm({
    openingBalance: account.openingBalance ?? 0,
    openingDate: account.openingDate || todayISO(),
  });
  const submit = () => {
    const ok = validate((v) => {
      const e = {};
      if (v.openingBalance === '' || !Number.isFinite(Number(v.openingBalance))) e.openingBalance = 'Enter the balance';
      if (!v.openingDate) e.openingDate = 'Date is required';
      return e;
    });
    if (ok) onSave(account, values, setErrors);
  };
  return (
    <Modal
      open
      size="sm"
      title={`Opening Balance · ${account.bankName}`}
      subtitle={`${account.accountName} · ${account.accountMasked}`}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon="check" loading={busy} onClick={submit}>Save</Button>
        </>
      }
    >
      <FormGrid cols={1}>
        <TextInput label="Balance as per bank statement" required type="number" step="any" value={values.openingBalance} error={errors.openingBalance} onChange={(e) => setField('openingBalance', e.target.value)} />
        <TextInput
          label="Balance as on (date)"
          required
          type="date"
          value={values.openingDate}
          error={errors.openingDate}
          hint="Receipts and vendor payments from this date onward are added / deducted automatically."
          onChange={(e) => setField('openingDate', e.target.value)}
        />
      </FormGrid>
    </Modal>
  );
}

/** Company bank accounts with a live balance: opening + receipts − vendor payments. */
export default function BankAccountsPage() {
  const result = useAsync(() => bankAccountApi.list(), []);
  const { busy, run } = useActionRunner(result.reload);
  const [editing, setEditing] = useState(null);
  const rows = result.data || [];
  const total = rows.reduce((s, a) => s + a.currentBalance, 0);

  const save = async (account, values, onFieldErrors) => {
    if (await run(() => bankAccountApi.update(account.id, values), `${account.bankName} opening balance saved`, onFieldErrors)) setEditing(null);
  };

  const columns = [
    {
      key: 'bankName',
      header: 'Bank Account',
      render: (a) => (
        <div className="svc-name">
          <strong>{a.bankName} · {a.accountMasked}</strong>
          <small>{a.accountName} · IFSC {a.ifsc}</small>
        </div>
      ),
    },
    {
      key: 'openingBalance',
      header: 'Opening Balance',
      align: 'right',
      render: (a) => (
        <div className="svc-name">
          <span className="num">{inr(a.openingBalance)}</span>
          <small>{a.openingDate ? `as on ${formatDate(a.openingDate)}` : 'not set'}</small>
        </div>
      ),
    },
    { key: 'totalIn', header: '+ Received', align: 'right', render: (a) => <span className="num">{inr(a.totalIn)}</span> },
    { key: 'totalOut', header: '− Paid to Vendors', align: 'right', render: (a) => <span className="num">{inr(a.totalOut)}</span> },
    { key: 'currentBalance', header: 'Current Balance', align: 'right', render: (a) => <strong className="num">{inr(a.currentBalance)}</strong> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (a) => <Button size="sm" icon="edit" onClick={(e) => { e.stopPropagation(); setEditing(a); }}>Opening Balance</Button>,
    },
  ];

  return (
    <div className="page">
      <PageHeader
        breadcrumbs={[{ label: 'Master Data' }, { label: 'Bank Accounts' }]}
        title="Bank Accounts"
        description="Current bank balance = opening balance + confirmed customer receipts − payments made to vendors"
        actions={<Button icon="refresh" onClick={result.reload}>Refresh</Button>}
      />
      <KpiStrip
        items={[
          { label: 'Current Bank Balance', value: formatMoney(total), icon: 'building', tone: 'teal', hint: `${rows.length} account(s)` },
          { label: 'Received (since opening)', value: formatMoney(rows.reduce((s, a) => s + a.totalIn, 0)), icon: 'download', tone: 'green' },
          { label: 'Paid to Vendors', value: formatMoney(rows.reduce((s, a) => s + a.totalOut, 0)), icon: 'upload', tone: 'coral' },
        ]}
      />
      <Card flush className="list-card" title="Accounts" subtitle="Set each account's opening balance from your bank statement so the dashboard shows the real balance">
        {result.error ? (
          <EmptyState icon="alert" title="Could not load bank accounts" message={result.error} action={<Button icon="refresh" onClick={result.reload}>Retry</Button>} />
        ) : (
          <DataTable columns={columns} rows={rows} loading={result.loading} onRowClick={setEditing} empty={<EmptyState icon="building" title="No bank accounts" />} />
        )}
      </Card>
      {editing && <OpeningBalanceModal account={editing} busy={busy} onSave={save} onClose={() => setEditing(null)} />}
    </div>
  );
}
