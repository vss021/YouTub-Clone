const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'always' });
const DATE_FORMAT = { day: 'numeric', month: 'short', year: 'numeric' };

const pad = (value) => String(value).padStart(2, '0');

/** ISO 8601 duration ("PT1H2M3S", "P1DT2H") to "1:02:03". Null when there is nothing to show. */
export function formatDuration(iso) {
  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(iso ?? '');
  if (!match) return null;
  const [days, hours, minutes, seconds] = match.slice(1).map((part) => Number(part ?? 0));
  const totalHours = days * 24 + hours;
  if (totalHours + minutes + seconds === 0) return null;
  return totalHours > 0
    ? `${totalHours}:${pad(minutes)}:${pad(seconds)}`
    : `${minutes}:${pad(seconds)}`;
}

/** 1422 -> "1.4K". Null when YouTube hides the number. */
export function formatCount(value) {
  return typeof value === 'number' && Number.isFinite(value) ? compact.format(value) : null;
}

/** formatCountLabel(1, 'view') -> "1 view" */
export function formatCountLabel(value, noun) {
  const count = formatCount(value);
  return count && `${count} ${noun}${value === 1 ? '' : 's'}`;
}

const UNITS = [
  ['month', 30 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
];
const YEAR_SECONDS = 365 * 24 * 60 * 60;

/** "3 days ago", or a plain date once it is a year old. */
export function formatTimeAgo(value, now = Date.now()) {
  const date = new Date(value ?? NaN);
  if (Number.isNaN(date.getTime())) return null;
  const seconds = Math.floor((now - date.getTime()) / 1000);
  if (seconds < 0 || seconds >= YEAR_SECONDS) return date.toLocaleDateString('en-US', DATE_FORMAT);
  for (const [unit, size] of UNITS) {
    if (seconds >= size) return relative.format(-Math.floor(seconds / size), unit);
  }
  return 'just now';
}
