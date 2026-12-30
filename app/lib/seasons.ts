/**
 * Home page seasons (Sydney, Dec 2026). Dates are the shopper's local date.
 * - holiday: Oct 1 – Dec 25
 * - valentine: Dec 26 – Feb 14
 */
export type Season = 'holiday' | 'valentine' | null;

export function homeSeason(d = new Date()): Season {
  const m = d.getMonth(); // 0 = Jan
  const day = d.getDate();
  if (m >= 9 && !(m === 11 && day > 25)) return 'holiday';
  if ((m === 11 && day > 25) || m === 0 || (m === 1 && day <= 14)) return 'valentine';
  return null;
}
