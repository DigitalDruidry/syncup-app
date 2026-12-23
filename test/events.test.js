import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDate, getRelativeTime, groupEvents, shiftEnd, suggestNewDate, toLocalInput } from '../src/events.js';

const now = new Date('2026-03-10T10:00');
const label = (date, at = now) => getRelativeTime({ date }, at);

test('day labels follow the calendar, not elapsed hours', () => {
  assert.equal(label('2026-03-10T19:00'), 'Today');
  assert.equal(label('2026-03-11T21:00'), 'Tomorrow');
  assert.equal(label('2026-03-11T00:30'), 'Tomorrow');
  assert.equal(label('2026-03-09T23:00'), 'Yesterday');
  assert.equal(label('2026-03-08T19:00'), '2 days ago');
  assert.equal(label('2026-03-17T08:00'), 'In 7 days');
});

test('an event in progress is happening now, and still upcoming', () => {
  const event = { date: '2026-03-10T09:00' };
  assert.equal(getRelativeTime(event, now), 'Happening now');
  assert.deepEqual(groupEvents([event], now).upcoming, [event]);
});

test('events are asked about once they end, until answered or 30 days old', () => {
  const ended = { id: 'ended', date: '2026-03-10T06:00' };
  const long = { id: 'long', date: '2026-03-09T09:00', endDate: '2026-03-11T17:00' };
  const answered = { id: 'answered', date: '2026-03-09T19:00', status: 'happened' };
  const cancelled = { id: 'cancelled', date: '2026-03-08T19:00', status: 'cancelled' };
  const old = { id: 'old', date: '2025-11-01T19:00' };
  const ids = (list) => list.map((e) => e.id);
  const groups = groupEvents([old, cancelled, answered, long, ended], now);
  assert.deepEqual(ids(groups.needsAnswer), ['ended']);
  assert.deepEqual(ids(groups.upcoming), ['long']);
  assert.deepEqual(ids(groups.history), ['answered', 'cancelled', 'old']);
});

test('old ISO dates convert for the date input, and bad dates do not throw', () => {
  const local = new Date(2026, 2, 10, 19, 0);
  assert.equal(toLocalInput(local.toISOString()), '2026-03-10T19:00');
  assert.equal(toLocalInput('nonsense'), '');
  assert.equal(formatDate('nonsense'), 'Date not set');
  assert.equal(groupEvents([{ date: 'nonsense' }], now).upcoming.length, 1);
});

test('rescheduling keeps the weekday, time and length', () => {
  const event = { date: '2026-02-20T18:00', endDate: '2026-02-20T22:30' };
  const date = suggestNewDate(event, now);
  assert.equal(date, '2026-03-13T18:00');
  assert.equal(shiftEnd(event, date), '2026-03-13T22:30');
});
