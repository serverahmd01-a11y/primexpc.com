import api from '@/lib/api';
import { ids, type Config } from './calendar';

export async function loadSettings(): Promise<Config> {
  const { data } = await api.get<Config>('/admin/settings/festivals');
  if (!data?.overrides || !ids.includes(data.festival))
    throw Error('Unavailable');
  return data;
}

export async function saveSettings(config: Config) {
  await api.put('/admin/settings/festivals', config);
}

export async function loadEffect() {
  const { data } = await api.get<Pick<Config, 'festival' | 'intensity'>>(
    '/settings/public/festivals',
  );
  if (ids.includes(data?.festival)) return data;
}
