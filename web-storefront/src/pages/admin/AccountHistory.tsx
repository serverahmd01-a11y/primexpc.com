import { useEffect, useState } from 'react';
import api from '@/lib/api';

type EventRow = {
  _id: string;
  customerId: string;
  at: string;
  email: string;
  action: string;
  adminEmail?: string;
  detail?: string;
};

export type Stats = { requests?: number; resets?: number; adminChanges?: number };

export function ResetCounts({ stats }: { stats?: Stats }) {
  return <div className="text-xs leading-5 text-muted-foreground">
    <span className="whitespace-nowrap">{stats?.requests ?? 0} requests</span> · <span className="whitespace-nowrap">{stats?.resets ?? 0} completed</span>
    {!!stats?.adminChanges && <span> · {stats.adminChanges} admin changes</span>}
  </div>;
}

export default function AccountHistory({ customerId }: { customerId?: string }) {
  const [input, setInput] = useState('');
  const [email, setEmail] = useState('');
  const [rows, setRows] = useState<EventRow[]>([]);
  const [before, setBefore] = useState('');
  const [more, setMore] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    api.get('/admin/account-events', { params: { customerId, email, before: before || undefined } })
      .then(({ data }) => {
        if (!active) return;
        setRows(prev => before ? [...prev, ...data.events] : data.events);
        setMore(data.more);
      })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [customerId, email, before, reload]);

  function refresh() {
    setRows([]);
    setBefore('');
    setMore(false);
    setEmail(input.trim());
    setReload(n => n + 1);
  }

  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold">Account History</h2>
        <form className="flex flex-wrap items-center gap-2" onSubmit={e => { e.preventDefault(); refresh(); }}>
          {!customerId && <input type="email" aria-label="Filter by exact email" placeholder="Exact email address" value={input} onChange={e => setInput(e.target.value)} className="h-9 rounded-lg border border-border bg-input px-3 text-sm" />}
          <button className="text-sm font-bold text-primary">{customerId ? 'Refresh' : 'Search'}</button>
        </form>
      </div>
      <p className="text-xs text-muted-foreground">Tracking starts when this feature is enabled. Requests include repeats and may come from anyone who knows the email address.</p>
      {error && <p role="alert" className="text-sm text-destructive">Could not load history. Try again.</p>}
      {!loading && !error && !rows.length && <p className="py-4 text-sm text-muted-foreground">No recorded activity yet.</p>}
      <ol className="divide-y divide-border">
        {rows.map(row => (
          <li key={row._id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
            <div className="min-w-0 max-w-full wrap-anywhere">
              <strong className={row.action === 'Suspended' ? 'text-destructive' : ''}>{row.action}</strong>
              {!customerId && <div className="mt-1 break-all">{row.email} <span className="text-xs text-muted-foreground">· {row.customerId}</span></div>}
              {row.adminEmail && <div className="break-all text-xs text-muted-foreground">Admin · {row.adminEmail}</div>}
              {row.detail && <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{row.detail}</p>}
            </div>
            <time className="text-xs text-muted-foreground" dateTime={row.at}>{new Date(row.at).toLocaleString()}</time>
          </li>
        ))}
      </ol>
      {loading && <p className="text-xs text-muted-foreground">Loading…</p>}
      {more && !loading && <button className="text-sm font-bold text-primary" onClick={() => setBefore(rows[rows.length - 1]._id)}>Show older activity</button>}
    </section>
  );
}

export function AccountAccess({ id, email, suspended, stats, onChange }: {
  id: string; email: string; suspended: boolean; stats?: Stats; onChange: (value: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const action = suspended ? 'Reactivate' : 'Suspend';

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!reason.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      await api.patch('/admin/customers/' + id + '/suspension', { suspended: !suspended, reason: reason.trim() });
      onChange(!suspended);
      setOpen(false);
      setReason('');
    } catch (err) {
      setError((err as { response?: { data?: { error?: string } } }).response?.data?.error || 'Could not change account access.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold">Account access · <span className={suspended ? 'text-destructive' : 'text-primary'}>{suspended ? 'Suspended' : 'Active'}</span></h2>
          <p className="mt-2 text-xs font-semibold">Password resets</p>
          <ResetCounts stats={stats} />
        </div>
        {!open && <button className="rounded-lg border border-border px-4 py-2 text-sm font-bold hover:bg-surface" onClick={() => setOpen(true)}>{action} User</button>}
      </div>
      {open && <form onSubmit={submit} className="mt-4 space-y-3 border-t border-border pt-4">
        <p className="break-all text-sm font-semibold">{action} {email}?</p>
        <p className="text-sm text-muted-foreground">{suspended ? 'The customer can sign in again with their password.' : 'This ends current sessions, cancels recovery codes and blocks sign-in and password resets until reactivation.'}</p>
        <label className="block text-sm">Reason for the admin record
          <textarea required maxLength={500} value={reason} onChange={e => setReason(e.target.value)} className="mt-2 block w-full rounded-lg border border-border bg-input p-3" />
        </label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex gap-4 text-sm font-bold">
          <button disabled={busy || !reason.trim()} className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50">{busy ? 'Saving…' : suspended ? 'Confirm reactivation' : 'Confirm suspension'}</button>
          <button type="button" disabled={busy} onClick={() => { setOpen(false); setError(''); setReason(''); }}>Cancel</button>
        </div>
      </form>}
    </section>
  );
}
