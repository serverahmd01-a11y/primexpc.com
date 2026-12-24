// Dates in India. Moving holidays follow timeanddate.com/holidays/india/{year}
// and Ahmedabad Bestu Varas dates from Gujarati Calendar and MyPanchang.
export const calendar = {
  christmas: { name: 'Christmas', effect: 'snow', dates: ['12-24/12-25'] },
  newyear: { name: 'New Year', effect: 'fireworks', dates: ['12-31', '01-01'] },
  uttarayan: { name: 'Uttarayan', effect: 'kites', dates: ['01-14/01-15'] },
  republic: { name: 'Republic Day', effect: 'tricolour', dates: ['01-26'] },
  independence: {
    name: 'Independence Day',
    effect: 'tricolour',
    dates: ['08-15'],
  },
  gujarat: { name: 'Gujarat Day', effect: 'tricolour', dates: ['05-01'] },
  shivratri: {
    name: 'Maha Shivaratri',
    effect: 'stars',
    dates: ['2026-02-15', '2027-03-06', '2028-02-23'],
  },
  holi: {
    name: 'Holi',
    effect: 'colours',
    dates: ['2026-03-04', '2027-03-22', '2028-03-11'],
  },
  eid: {
    name: 'Eid al-Fitr',
    effect: 'moon',
    dates: ['2026-03-21', '2027-03-10', '2028-02-27'],
  },
  ram: {
    name: 'Ram Navami',
    effect: 'marigold',
    dates: ['2026-03-26', '2027-04-15', '2028-04-03'],
  },
  mahavir: {
    name: 'Mahavir Jayanti',
    effect: 'petals',
    dates: ['2026-03-31', '2027-04-19', '2028-04-07'],
  },
  easter: {
    name: 'Easter',
    effect: 'petals',
    dates: ['2026-04-05', '2027-03-28', '2028-04-16'],
  },
  bakrid: {
    name: 'Eid al-Adha',
    effect: 'moon',
    dates: ['2026-05-28', '2027-05-17', '2028-05-06'],
  },
  rakhi: {
    name: 'Raksha Bandhan',
    effect: 'rakhi',
    dates: ['2026-08-28', '2027-08-17', '2028-08-05'],
  },
  janmashtami: {
    name: 'Janmashtami',
    effect: 'feather',
    dates: ['2026-09-04', '2027-08-25', '2028-08-13'],
  },
  ganesh: {
    name: 'Ganesh Chaturthi',
    effect: 'marigold',
    dates: ['2026-09-14', '2027-09-04', '2028-08-23'],
  },
  onam: {
    name: 'Onam',
    effect: 'petals',
    dates: ['2026-08-26', '2027-09-12', '2028-09-01'],
  },
  navratri: {
    name: 'Navratri',
    effect: 'dandiya',
    dates: [
      '2026-10-11/2026-10-19',
      '2027-09-30/2027-10-08',
      '2028-09-19/2028-09-26',
    ],
  },
  dussehra: {
    name: 'Dussehra',
    effect: 'fireworks',
    dates: ['2026-10-20', '2027-10-09', '2028-09-27'],
  },
  diwali: {
    name: 'Diwali',
    effect: 'diya',
    dates: ['2026-11-08', '2027-10-29', '2028-10-17'],
  },
  bestu: {
    name: 'Gujarati New Year',
    effect: 'diya',
    dates: ['2026-11-10', '2027-10-30', '2028-10-18'],
  },
  bhaidooj: {
    name: 'Bhai Dooj',
    effect: 'rakhi',
    dates: ['2026-11-11', '2027-10-31', '2028-10-19'],
  },
};
export const ids = Object.keys(calendar);
const india = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
export function today(date = new Date()) {
  return india.format(date);
}
export function activeFestival(config, day = today()) {
  if (config.mode === 'off') return;
  if (config.mode === 'on') return config.festival;
  const custom = ids.find((id) => {
    const range = config.overrides[id];
    return range && range.start <= day && day <= range.end;
  });
  return (
    custom ??
    ids.find((id) => {
      const range = config.overrides[id];
      if (
        range &&
        day.slice(0, 4) >= range.start.slice(0, 4) &&
        day.slice(0, 4) <= range.end.slice(0, 4)
      )
        return false;
      return calendar[id].dates.some((value) => {
        const [start, end = start] = value.split('/');
        const key = start.length === 5 ? day.slice(5) : day;
        return start <= key && key <= end;
      });
    })
  );
}
