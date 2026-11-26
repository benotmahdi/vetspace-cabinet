import test from 'node:test';
import assert from 'node:assert/strict';
import { getAlgiersTimeParts, getClinicStatus, WEEKLY_SCHEDULE } from './clinicHours';

test('getAlgiersTimeParts converts UTC to UTC+1 Algiers time', () => {
  // 2026-11-24 is a Tuesday. 09:00 UTC => 10:00 Algiers.
  const parts = getAlgiersTimeParts(new Date('2026-11-24T09:00:00Z'));
  assert.equal(parts.dayIndex, 2);
  assert.equal(parts.minutes, 600);
});

test('clinic is closed on Monday and reports Tuesday 10:00 opening in EN, FR, and AR', () => {
  // 2026-11-23 is Monday. 13:00 UTC => 14:00 Algiers.
  const status = getClinicStatus(new Date('2026-11-23T13:00:00Z'));
  assert.equal(status.isOpen, false);
  assert.equal(status.statusLabel.en, 'Closed today');
  assert.equal(status.statusLabel.ar, 'مغلق اليوم');
  assert.equal(status.detailLabel.en, 'Opens Tue at 10:00');
  assert.equal(status.detailLabel.fr, 'Ouvre Mar à 10h00');
  assert.equal(status.detailLabel.ar, 'يفتح الثلاثاء على الساعة 10:00');
});

test('clinic is open Tuesday at 11:30 Algiers time', () => {
  const status = getClinicStatus(new Date('2026-11-24T10:30:00Z'));
  assert.equal(status.isOpen, true);
  assert.equal(status.statusLabel.en, 'Open now');
  assert.equal(status.statusLabel.ar, 'مفتوح الآن');
  assert.equal(status.detailLabel.en, 'Until 19:00 (Algiers)');
});

test('clinic is closed Tuesday morning before 10:00 Algiers time', () => {
  const status = getClinicStatus(new Date('2026-11-24T08:15:00Z'));
  assert.equal(status.isOpen, false);
  assert.equal(status.detailLabel.en, 'Opens today at 10:00');
  assert.equal(status.detailLabel.ar, 'يفتح اليوم على الساعة 10:00');
});

test('clinic skips Monday when calculating next opening after Sunday evening', () => {
  const status = getClinicStatus(new Date('2026-11-22T19:30:00Z'));
  assert.equal(status.isOpen, false);
  assert.equal(status.detailLabel.en, 'Opens Tue at 10:00');
});

test('Friday opens at 14:30 Algiers time', () => {
  const before = getClinicStatus(new Date('2026-11-27T12:00:00Z'));
  assert.equal(before.isOpen, false);
  assert.equal(before.detailLabel.en, 'Opens today at 14:30');

  const open = getClinicStatus(new Date('2026-11-27T14:00:00Z'));
  assert.equal(open.isOpen, true);
});

test('weekly schedule preserves all 7 days with Monday closed', () => {
  assert.equal(WEEKLY_SCHEDULE.length, 7);
  const monday = WEEKLY_SCHEDULE.find((d) => d.dayIndex === 1);
  assert.equal(monday?.isClosed, true);
});
