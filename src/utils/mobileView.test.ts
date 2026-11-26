import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MOBILE_BREAKPOINT_PX,
  isPhoneViewport,
  isValidMobileTab,
} from './mobileView';

test('isPhoneViewport automatically enables Phone UI below 768px breakpoint', () => {
  assert.equal(isPhoneViewport(375), true);
  assert.equal(isPhoneViewport(390), true);
  assert.equal(isPhoneViewport(430), true);
  assert.equal(isPhoneViewport(MOBILE_BREAKPOINT_PX - 1), true);
});

test('isPhoneViewport uses desktop layout at and above 768px breakpoint', () => {
  assert.equal(isPhoneViewport(MOBILE_BREAKPOINT_PX), false);
  assert.equal(isPhoneViewport(1024), false);
  assert.equal(isPhoneViewport(1440), false);
});

test('isValidMobileTab validates allowed bottom-bar tab identifiers', () => {
  assert.equal(isValidMobileTab('home'), true);
  assert.equal(isValidMobileTab('services'), true);
  assert.equal(isValidMobileTab('guide'), true);
  assert.equal(isValidMobileTab('visit'), true);
  assert.equal(isValidMobileTab('booking'), false);
  assert.equal(isValidMobileTab(null), false);
});
