import { lazy, Suspense, useEffect, useState } from 'react';
import { today, type Config } from './calendar';
import { loadEffect } from './settings';

export const Decorations = lazy(() => import('./Decorations'));

export default function FestivalSeason() {
  const [config, setConfig] =
    useState<Pick<Config, 'festival' | 'intensity'>>();
  const [day, setDay] = useState(today);
  const [hidden, hide] = useState(() => {
    try {
      return sessionStorage.getItem('primex_hide_festival');
    } catch {
      return null;
    }
  });
  useEffect(() => {
    let alive = true;
    let loading = false;
    async function update() {
      if (document.hidden || loading) return;
      loading = true;
      setDay(today());
      try {
        const next = await loadEffect();
        if (alive) setConfig(next);
      } catch {
        if (alive) setConfig(undefined);
      } finally {
        loading = false;
      }
    }
    update();
    const timer = setInterval(() => {
      if (today() !== day) update();
    }, 30000);
    const refresh = setInterval(update, 300000);
    document.addEventListener('visibilitychange', update);
    return () => {
      alive = false;
      clearInterval(timer);
      clearInterval(refresh);
      document.removeEventListener('visibilitychange', update);
    };
  }, [day]);
  const id = config?.festival;
  const key = day + '-' + id;
  if (!id || !config || hidden === key) return null;
  return (
    <Suspense fallback={null}>
      <Decorations
        key={key}
        id={id}
        intensity={config.intensity}
        close={() => {
          hide(key);
          try {
            sessionStorage.setItem('primex_hide_festival', key);
          } catch {
            /* Storage may be blocked. */
          }
        }}
      />
    </Suspense>
  );
}
