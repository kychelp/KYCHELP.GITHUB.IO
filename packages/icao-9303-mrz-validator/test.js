'use strict';
const assert = require('assert');
const { computeCheckDigit, verifyCheckDigit, validateTD3, validateTD1 } = require('./index');

// 1. Standard ICAO 9303 example check digit
assert.strictEqual(computeCheckDigit('520727'), '3');
assert.strictEqual(computeCheckDigit('L898902C3'), '6');
assert.strictEqual(verifyCheckDigit('L898902C3', '6'), true);
assert.strictEqual(verifyCheckDigit('L898902C3', '0'), false);

// 2. Official ICAO Doc 9303 TD3 specimen (Utopia / Anna Maria Eriksson)
const td3 = validateTD3(
  'P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<',
  'L898902C36UTO7408122F1204159ZE184226B<<<<<10'
);
assert.strictEqual(td3.valid, true, 'Official ICAO TD3 specimen must pass all 5 check digits');
assert.strictEqual(td3.surname, 'ERIKSSON');
assert.strictEqual(td3.givenNames, 'ANNA MARIA');
assert.strictEqual(td3.issuingState, 'UTO');

// 3. Corrupted TD3 check digit must fail
const td3Bad = validateTD3(
  'P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<',
  'L898902C30UTO7408122F1204159ZE184226B<<<<<10'
);
assert.strictEqual(td3Bad.valid, false);
assert.strictEqual(td3Bad.checks.documentNumber, false);

// 4. Official ICAO Doc 9303 TD1 specimen
const td1 = validateTD1(
  'I<UTOD231458907<<<<<<<<<<<<<<<',
  '7408122F1204159UTO<<<<<<<<<<<6',
  'ERIKSSON<<ANNA<MARIA<<<<<<<<<<'
);
assert.strictEqual(td1.valid, true, 'Official ICAO TD1 specimen must pass all 4 check digits');
assert.strictEqual(td1.documentNumber, 'D23145890');

console.log('ALL_MRZ_TESTS_PASSED (4/4)');
