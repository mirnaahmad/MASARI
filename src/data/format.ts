/** Arabic month names (Levantine order) used across the app. */
const ARABIC_MONTHS = [
  'كانون الثاني',
  'شباط',
  'آذار',
  'نيسان',
  'أيار',
  'حزيران',
  'تموز',
  'آب',
  'أيلول',
  'تشرين الأول',
  'تشرين الثاني',
  'كانون الأول',
];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** "2026-12-10T08:05:00+03:00" → "10/12 · 08:05" */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)} · ${pad(date.getHours())}:${pad(
    date.getMinutes(),
  )}`;
}

/** "2026-12-10T08:05:00+03:00" → "08:05" */
export function formatTime(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "2026-12-10T08:05:00+03:00" → "10 كانون الأول 2026" */
export function formatDateLong(iso: string): string {
  const date = new Date(iso);
  return `${date.getDate()} ${ARABIC_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}
