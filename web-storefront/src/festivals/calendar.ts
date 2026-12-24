import {
  calendar,
  today,
  activeFestival as resolveFestival,
} from '../../../backend/src/festival-calendar/calendar.js';
export { calendar, today };
export type Festival = keyof typeof calendar;
export const ids = Object.keys(calendar) as Festival[];
export type Config = {
  mode: 'auto' | 'on' | 'off';
  festival: Festival;
  intensity: 'light' | 'regular';
  overrides: Partial<Record<Festival, { start: string; end: string }>>;
};
export const defaults: Config = {
  mode: 'auto',
  festival: 'christmas',
  intensity: 'light',
  overrides: {},
};
export function activeFestival(
  config: Config,
  day = today(),
): Festival | undefined {
  return resolveFestival(config, day);
}
