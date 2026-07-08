const MONTHS = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

export function isTomorrow(date: Date): boolean {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return isSameDay(date, tomorrow);
}

export function formatBookingDate(date: Date): string {
  if (isToday(date)) return "сегодня";
  if (isTomorrow(date)) return "завтра";
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function formatBookingDateLabel(date: Date): string {
  if (isToday(date)) return "Сегодня";
  if (isTomorrow(date)) return "Завтра";
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}
