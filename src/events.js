// Date and status logic, kept free of React and Firebase so it can be tested.

export const STATUS = { HAPPENED: 'happened', CANCELLED: 'cancelled' };

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// Used when an event has no end time.
const DEFAULT_DURATION = 3 * HOUR;

// Older unanswered events go straight to History, so nobody is asked about
// things from months ago.
const ASK_FOR = 30 * DAY;

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const time = (value) => new Date(value).getTime();
const pad = (n) => String(n).padStart(2, '0');

/** Formats a date for <input type="datetime-local">, in local time. */
export const toLocalInput = (value) => {
  const d = new Date(value);
  if (!value || Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatDate = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return 'Date not set';
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

export const getEnd = (event) => {
  const start = time(event.date);
  const end = time(event.endDate);
  return end > start ? end : start + DEFAULT_DURATION;
};

export const hasEnded = (event, now) => getEnd(event) <= now.getTime();

export const getRelativeTime = (event, now) => {
  const date = new Date(event.date);
  if (Number.isNaN(date.getTime())) return 'No date';
  if (date <= now && !hasEnded(event, now)) return 'Happening now';

  // Compare calendar days, not hours. Rounding absorbs daylight saving shifts.
  const days = Math.round((startOfDay(date) - startOfDay(now)) / DAY);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return days > 0 ? `In ${days} days` : `${-days} days ago`;
};

/** Sorts events into the three sections on the page. */
export const groupEvents = (events, now) => {
  const upcoming = [];
  const needsAnswer = [];
  const history = [];

  for (const event of events) {
    if (event.status) history.push(event);
    else if (!hasEnded(event, now)) upcoming.push(event);
    else if (now.getTime() - getEnd(event) <= ASK_FOR) needsAnswer.push(event);
    else history.push(event);
  }

  // An event with an unreadable date sorts last in Upcoming, where it can be fixed.
  const sortKey = (event) => time(event.date) || Infinity;
  upcoming.sort((a, b) => (sortKey(a) < sortKey(b) ? -1 : 1));
  needsAnswer.sort((a, b) => time(b.date) - time(a.date));
  history.sort((a, b) => time(b.date) - time(a.date));
  return { upcoming, needsAnswer, history };
};

/** Same weekday and time as before, on the next such day that is still ahead. */
export const suggestNewDate = (event, now) => {
  const date = new Date(event.date);
  while (date <= now) date.setDate(date.getDate() + 7);
  return toLocalInput(date);
};

/** The end time that keeps an event's length when its start moves. */
export const shiftEnd = (event, newStart) => {
  if (!event.endDate) return '';
  const length = time(event.endDate) - time(event.date);
  return length > 0 ? toLocalInput(time(newStart) + length) : '';
};
