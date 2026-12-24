import { activeFestival, ids } from '../festival-calendar/calendar.js';
const names = new Set(ids);
export const defaultFestivals = {
  mode: 'auto',
  festival: 'christmas',
  intensity: 'light',
  overrides: {},
};

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(value);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function festivalSettings(input) {
  if (
    !input ||
    !['auto', 'on', 'off'].includes(input.mode) ||
    !names.has(input.festival) ||
    !['light', 'regular'].includes(input.intensity) ||
    !input.overrides ||
    typeof input.overrides !== 'object' ||
    Array.isArray(input.overrides)
  )
    return null;
  const overrides = {};
  for (const [id, range] of Object.entries(input.overrides)) {
    if (
      !names.has(id) ||
      !validDate(range?.start) ||
      !validDate(range?.end) ||
      range.start > range.end
    )
      return null;
    overrides[id] = { start: range.start, end: range.end };
  }
  return {
    mode: input.mode,
    festival: input.festival,
    intensity: input.intensity,
    overrides,
  };
}

// Never expose manual selections, dates or future overrides to shoppers.
export function storefrontEffect(config, day) {
  const festival = activeFestival(config, day);
  return festival
    ? { festival, intensity: config.intensity }
    : { festival: null };
}
