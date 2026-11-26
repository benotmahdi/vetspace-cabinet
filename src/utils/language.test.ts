import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectDeviceLanguage,
  getLanguageDirection,
  resolveInitialLanguage,
} from './language';

test('detectDeviceLanguage matches Arabic, French, and English regional tags', () => {
  assert.equal(detectDeviceLanguage(['ar-DZ', 'fr-FR']), 'ar');
  assert.equal(detectDeviceLanguage(['ar']), 'ar');
  assert.equal(detectDeviceLanguage(['fr-DZ', 'en-US']), 'fr');
  assert.equal(detectDeviceLanguage(['en-GB']), 'en');
  assert.equal(detectDeviceLanguage(['de-DE', 'ar-MA']), 'ar');
  assert.equal(detectDeviceLanguage(['es-ES', 'de-DE']), 'en');
  assert.equal(detectDeviceLanguage([]), 'en');
});

test('resolveInitialLanguage respects query > stored > device priority', () => {
  assert.equal(
    resolveInitialLanguage({
      queryLang: 'ar',
      storedLang: 'fr',
      deviceLocales: ['en-US'],
    }),
    'ar'
  );

  assert.equal(
    resolveInitialLanguage({
      queryLang: null,
      storedLang: 'fr',
      deviceLocales: ['ar-DZ'],
    }),
    'fr'
  );

  assert.equal(
    resolveInitialLanguage({
      queryLang: null,
      storedLang: null,
      deviceLocales: ['ar-DZ', 'fr-FR'],
    }),
    'ar'
  );
});

test('getLanguageDirection returns rtl for Arabic and ltr for Latin languages', () => {
  assert.equal(getLanguageDirection('ar'), 'rtl');
  assert.equal(getLanguageDirection('fr'), 'ltr');
  assert.equal(getLanguageDirection('en'), 'ltr');
});
