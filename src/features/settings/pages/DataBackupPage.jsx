import { useRef, useState } from 'react';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import DataTable from '../../../components/ui/DataTable';
import PageHeader from '../../../components/ui/PageHeader';
import { useAsync } from '../../../hooks/useAsync';
import { useToast } from '../../../hooks/useToast';
import { backupApi } from '../../../services/api/backupApi';
import '../../sales-shared/sales.css';

const LABELS = {
  'purchase-orders': 'Customer POs',
  'proforma-invoices': 'Proforma invoices',
  'payments-received': 'Payments received',
  'sales-invoices': 'Sales invoices',
  'purchase-invoices': 'Purchase invoices',
  customers: 'Customers',
  'service-catalogue': 'Service catalogue',
  'bank-accounts': 'Bank accounts',
  'payment-terms': 'Payment terms',
  'sales-orders': 'Sales orders (old)',
};

const download = (data) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `secmyit-erp-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

/** All data lives in this browser: export it, restore it, or go back to the shipped JSON. */
export default function DataBackupPage() {
  const toast = useToast();
  const fileRef = useRef(null);
  const [busy, setBusy] = useState('');
  const [confirm, setConfirm] = useState(null); // { kind: 'import', backup, name } | { kind: 'reset' }
  const { data, loading } = useAsync(() => backupApi.exportAll().then((d) => ({ data: d })), []);

  const rows = data
    ? Object.keys(LABELS).map((k) => ({ id: k, name: LABELS[k], count: data.collections[k]?.length ?? 0 }))
    : [];

  const exportNow = async () => {
    setBusy('export');
    try {
      download(await backupApi.exportAll());
      toast.success('Backup downloaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy('');
    }
  };

  const pickFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      if (!backup?.collections) throw new Error('This is not a SecMyIT ERP backup file');
      setConfirm({ kind: 'import', backup, name: file.name });
    } catch (err) {
      toast.error(err instanceof SyntaxError ? 'The file is not valid JSON' : err.message);
    }
  };

  const apply = async () => {
    setBusy(confirm.kind);
    try {
      if (confirm.kind === 'import') await backupApi.importAll(confirm.backup);
      else await backupApi.resetAll();
      window.location.reload(); // every page and badge re-reads the restored data
    } catch (err) {
      toast.error(err.message);
      setBusy('');
      setConfirm(null);
    }
  };

  return (
    <div className="stack">
      <PageHeader
        breadcrumbs={[{ label: 'Settings' }, { label: 'Data & Backup' }]}
        title="Data & Backup"
        description="The ERP has no server: all data is saved in this browser. Download a backup regularly, and restore it on another computer or browser."
      />

      <Card
        title="Backup & restore"
        subtitle="A backup is one JSON file with every record."
        actions={
          <>
            <Button icon="upload" loading={busy === 'import'} onClick={() => fileRef.current?.click()}>
              Restore from backup
            </Button>
            <Button variant="primary" icon="download" loading={busy === 'export'} onClick={exportNow}>
              Download backup
            </Button>
          </>
        }
      >
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={pickFile} />
        <DataTable
          loading={loading}
          rows={rows}
          columns={[
            { key: 'name', header: 'Data', render: (r) => r.name },
            { key: 'count', header: 'Records', align: 'right', render: (r) => r.count },
          ]}
        />
      </Card>

      <Card title="Start again from the original data" subtitle="Replaces everything in this browser with the JSON files shipped with the app (public/data).">
        <Button variant="danger" icon="refresh" loading={busy === 'reset'} onClick={() => setConfirm({ kind: 'reset' })}>
          Reset to original data
        </Button>
      </Card>

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.kind === 'reset' ? 'Reset all data?' : 'Restore this backup?'}
        message={
          confirm?.kind === 'reset'
            ? 'Every change made in this browser is lost. Download a backup first if you may need it.'
            : `All data in this browser is replaced with "${confirm?.name}". Download a backup first if you may need the current data.`
        }
        confirmLabel={confirm?.kind === 'reset' ? 'Reset data' : 'Restore'}
        loading={Boolean(busy)}
        onConfirm={apply}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
