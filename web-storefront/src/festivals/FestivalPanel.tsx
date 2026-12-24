import { Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Save, Sparkles, ArrowUpRight } from 'lucide-react';
import {
  activeFestival,
  calendar,
  defaults,
  ids,
  today,
  type Config,
  type Festival,
} from './calendar';
import { Decorations } from './FestivalSeason';
import { loadSettings, saveSettings } from './settings';

const input =
  'mt-2 w-full min-w-0 h-11 rounded-lg border border-border bg-input px-3 text-base text-foreground focus:border-primary';
const label = 'block text-sm font-bold text-muted-foreground';
const secondary =
  'inline-flex justify-center items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-bold hover:border-primary';
export default function FestivalPanel() {
  const [config, set] = useState<Config>(defaults);
  const [ready, enable] = useState(false);
  const [busy, saving] = useState(false);
  const [preview, show] = useState(false);
  const [replays, replay] = useState(0);
  const [message, notify] = useState('');
  const day = today();
  const { mode, festival, intensity, overrides } = config;
  const active = activeFestival(config, day);
  const range = overrides[festival];
  useEffect(() => {
    let current = true;
    loadSettings()
      .then((value) => {
        if (current) {
          set(value);
          enable(true);
        }
      })
      .catch(() => notify('Could not load settings. Refresh to retry.'));
    return () => {
      current = false;
    };
  }, []);
  useEffect(() => {
    if (!preview) return;
    const timer = setTimeout(() => show(false), 15000);
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') show(false);
    };
    window.addEventListener('keydown', escape);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', escape);
    };
  }, [preview, festival, replays]);
  function update(change: Partial<Config>) {
    set({ ...config, ...change });
    notify('');
  }
  function changeDate(next?: { start: string; end: string }) {
    const copy = { ...overrides };
    if (next) copy[festival] = next;
    else delete copy[festival];
    update({ overrides: copy });
  }
  async function save() {
    const entries = Object.entries(overrides);
    for (const [id, dates] of entries) {
      if (!dates.start || !dates.end || dates.end < dates.start) {
        notify('Check dates for ' + calendar[id as Festival].name);
        return;
      }
      if (
        entries.some(
          ([other, r]) =>
            other !== id && r.start <= dates.end && dates.start <= r.end,
        )
      ) {
        notify('Custom dates overlap for ' + calendar[id as Festival].name);
        return;
      }
    }
    saving(true);
    try {
      await saveSettings(config);
      notify('Saved. Open storefronts refresh within five minutes.');
    } catch {
      notify('Could not save changes. Please try again.');
    } finally {
      saving(false);
    }
  }
  if (!ready)
    return <p role="status">{message || 'Loading festival settings...'}</p>;
  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display font-black text-xl flex items-center gap-3">
          <Sparkles className="text-primary" />
          Festival Effects
        </h2>
        <Link
          to="/"
          className="text-primary inline-flex items-center gap-1 font-bold"
        >
          Open store <ArrowUpRight size={16} />
        </Link>
      </div>
      <fieldset
        disabled={!ready || busy}
        className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-7 space-y-5"
      >
        <div className="flex gap-1 rounded-full p-1 bg-background">
          {(['auto', 'on', 'off'] as const).map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              className={
                'flex-1 rounded-full py-2 font-bold uppercase ' +
                (mode === m
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground')
              }
              onClick={() => update({ mode: m })}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-xs tracking-widest uppercase text-muted-foreground">
            Today · {day} IST · Selected settings
          </p>
          <p className="font-bold text-xl mt-1">
            {active
              ? calendar[active].name
              : mode === 'off'
                ? 'Effects disabled'
                : 'No festival today'}
          </p>
          <p className="text-sm text-muted-foreground">
            {mode === 'auto'
              ? 'Follows the festival calendar in Indian time.'
              : mode === 'on'
                ? 'The selected festival stays on until you change the mode.'
                : 'No effects will appear in the store.'}
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className={label}>
            Festival
            <select
              className={input}
              value={festival}
              onChange={(e) => update({ festival: e.target.value as Festival })}
            >
              {ids.map((id) => (
                <option key={id} value={id}>
                  {calendar[id].name}
                  {overrides[id] ? ' • custom' : ''}
                </option>
              ))}
            </select>
          </label>
          <label className={label}>
            Intensity
            <select
              className={input}
              value={intensity}
              onChange={(e) =>
                update({ intensity: e.target.value as Config['intensity'] })
              }
            >
              <option value="light">Light</option>
              <option value="regular">Regular</option>
            </select>
          </label>
        </div>
        <div className="space-y-3 border-y border-border py-4">
          <p className="font-bold">Auto dates · {calendar[festival].name}</p>
          <p className="text-sm text-muted-foreground">
            {calendar[festival].dates
              .map((d) => d.replace('/', ' to '))
              .join(' · ')}
            {calendar[festival].dates[0].split('/')[0].length === 5
              ? ' every year (MM-DD)'
              : ''}
          </p>
          <label className="flex items-center gap-2">
            <input
              className="accent-primary"
              type="checkbox"
              checked={!!range}
              onChange={(e) =>
                changeDate(
                  e.target.checked ? { start: day, end: day } : undefined,
                )
              }
            />
            Use custom dates for this festival
          </label>
          {range && (
            <div className="grid sm:grid-cols-2 gap-3">
              <label className={label}>
                First day
                <input
                  className={input}
                  type="date"
                  value={range.start}
                  onChange={(e) =>
                    changeDate({ ...range, start: e.target.value })
                  }
                />
              </label>
              <label className={label}>
                Last day
                <input
                  className={input}
                  type="date"
                  min={range.start}
                  value={range.end}
                  onChange={(e) =>
                    changeDate({ ...range, end: e.target.value })
                  }
                />
              </label>
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Custom dates take priority and replace this festival’s dates for the
            chosen year. Moving holidays are listed through 2028. Confirm Eid
            dates locally.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button className={secondary} onClick={() => show(!preview)}>
            <Eye size={17} />
            {preview ? 'Stop preview' : 'Preview · 15s'}
          </button>
          <button
            className="inline-flex justify-center items-center gap-2 rounded-full px-5 py-3 text-sm font-bold bg-primary text-primary-foreground disabled:opacity-60"
            onClick={save}
          >
            <Save size={16} />
            {busy ? 'Saving…' : 'Save effects'}
          </button>
        </div>
        <p className="text-sm text-muted-foreground">
          Preview shows only here. Shoppers can hide the animation. Cart and
          checkout stay clear.
        </p>
      </fieldset>
      <p role="status" className="text-primary">
        {message}
      </p>
      {preview && (
        <Suspense fallback={null}>
          <Decorations
            key={festival}
            id={festival}
            intensity={intensity}
            close={() => show(false)}
            onReplay={() => replay((n) => n + 1)}
            preview
          />
        </Suspense>
      )}
    </div>
  );
}
