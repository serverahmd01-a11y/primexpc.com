import { Link } from 'react-router-dom';
import { ResetCounts, type Stats } from './AccountHistory';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

type RequestRow = {
  id: string;
  customerId: string;
  stats?: Stats;
  name: string;
  email: string;
  requestedAt: string;
  issued: boolean;
  expiresAt: string;
};

export default function PasswordRequests() {
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [issued, setIssued] = useState<{ email: string; code: string; expiresAt: string }>();

  async function refresh() {
    setBusy(true);
    setError('');
    try {
      const response = await api.get<RequestRow[]>('/auth/recovery');
      setRows(response.data);
    } catch {
      setError('Could not load requests. Try refreshing.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { void refresh(); }, []);
  useEffect(() => {
    if (!issued) return;
    const timer = window.setTimeout(() => setIssued(undefined), Date.parse(issued.expiresAt) - Date.now());
    return () => window.clearTimeout(timer);
  }, [issued]);

  async function generate(row: RequestRow) {
    if (!window.confirm('Have you verified the owner of ' + row.email + '? The code will be shown only once.')) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/auth/recovery/' + row.id, { email: row.email });
      setIssued({ email: row.email, code: data.code, expiresAt: data.expiresAt });
      setRows(current => current.map(item => item.id === row.id
        ? { ...item, issued: true, expiresAt: data.expiresAt } : item));
    } catch {
      setError('Could not issue a code. Refresh to check whether this request is still pending.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-black">Password Requests</h1>
        <button disabled={busy} onClick={refresh} className="rounded-lg border border-border px-4 py-2 text-sm font-bold hover:text-primary disabled:opacity-50">
          {busy ? 'Loading…' : 'Refresh'}
        </button>
      </div>
      <p className="text-sm text-muted-foreground">Verify the customer before generating a code. Share it privately through their registered contact. Requests expire after 24 hours.</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {issued && (
        <div role="status" className="rounded-xl border border-primary/40 bg-primary/10 p-5">
          <p className="break-all text-sm font-bold">{issued.email}</p>
          <p className="my-2 font-mono text-3xl font-bold tracking-[0.25em] text-primary">{issued.code}</p>
          <p className="text-sm">Enter this code in the password field by {new Date(issued.expiresAt).toLocaleTimeString()}. It works once and locks after 5 incorrect attempts.</p>
          <button className="mt-3 text-sm font-bold underline" onClick={() => setIssued(undefined)}>Hide code permanently</button>
        </div>
      )}
      {!busy && !error && !rows.length && <p className="rounded-xl border border-border p-6 text-center text-muted-foreground">No active requests</p>}
      {rows.map(row => (
        <div key={row.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
          <div className="min-w-0 break-all">
            <Link className="font-bold text-primary hover:underline" to={'/admin/customers/' + row.customerId}>{row.name}</Link>
            <ResetCounts stats={row.stats} />
            <p className="text-sm">{row.email}</p>
            <p className="mt-1 text-xs text-muted-foreground">Requested {new Date(row.requestedAt).toLocaleString()}</p>
          </div>
          {row.issued
            ? <span className="text-sm text-muted-foreground">Code issued · Expires {new Date(row.expiresAt).toLocaleTimeString()}</span>
            : <button disabled={busy || !!issued} onClick={() => generate(row)} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">Generate 4-digit code</button>}
        </div>
      ))}
    </section>
  );
}
