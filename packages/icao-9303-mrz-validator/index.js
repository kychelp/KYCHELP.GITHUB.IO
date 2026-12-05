'use strict';

/**
 * ICAO Doc 9303 MRZ Check Digit (7-3-1 Modulo-10) Validator & TD3/TD1 Parser
 * Live online browser tester: https://www.filzra.com/en/mrz-tool/
 */

const WEIGHTS = [7, 3, 1];

function charValue(ch) {
  if (ch === '<') return 0;
  const code = ch.charCodeAt(0);
  if (code >= 48 && code <= 57) return code - 48; // 0-9
  if (code >= 65 && code <= 90) return code - 55; // A-Z => 10-35
  throw new Error(`Invalid MRZ character: "${ch}"`);
}

/**
 * Compute ICAO 9303 Modulo-10 check digit using repeating 7-3-1 weights.
 * @param {string} input
 * @returns {string} Single digit '0'-'9'
 */
function computeCheckDigit(input) {
  const s = String(input || '').toUpperCase();
  let sum = 0;
  for (let i = 0; i < s.length; i++) {
    sum += charValue(s[i]) * WEIGHTS[i % 3];
  }
  return String(sum % 10);
}

/**
 * Validate a field string against its expected check digit.
 * @param {string} field
 * @param {string} checkDigit
 * @returns {boolean}
 */
function verifyCheckDigit(field, checkDigit) {
  try {
    return computeCheckDigit(field) === String(checkDigit);
  } catch {
    return false;
  }
}

/**
 * Parse and validate an ICAO 9303 TD3 (2 lines x 44 chars) Passport MRZ.
 * @param {string} line1
 * @param {string} line2
 */
function validateTD3(line1, line2) {
  const l1 = String(line1 || '').trim().toUpperCase();
  const l2 = String(line2 || '').trim().toUpperCase();
  if (l1.length !== 44 || l2.length !== 44) {
    return { valid: false, format: 'TD3', error: 'TD3 MRZ requires two lines of exactly 44 characters each.' };
  }

  const docNumber = l2.slice(0, 9);
  const docNumberCd = l2[9];
  const nationality = l2.slice(10, 13);
  const birthDate = l2.slice(13, 19);
  const birthDateCd = l2[19];
  const sex = l2[20];
  const expiryDate = l2.slice(21, 27);
  const expiryDateCd = l2[27];
  const personalNumber = l2.slice(28, 42);
  const personalNumberCd = l2[42];
  const compositeCd = l2[43];

  const compositeSource = l2.slice(0, 10) + l2.slice(13, 20) + l2.slice(21, 43);

  const checks = {
    documentNumber: verifyCheckDigit(docNumber, docNumberCd),
    birthDate: verifyCheckDigit(birthDate, birthDateCd),
    expiryDate: verifyCheckDigit(expiryDate, expiryDateCd),
    personalNumber: personalNumberCd === '<' ? /^<+$/.test(personalNumber) : verifyCheckDigit(personalNumber, personalNumberCd),
    composite: verifyCheckDigit(compositeSource, compositeCd)
  };

  const nameRaw = l1.slice(5).split('<<');
  const surname = (nameRaw[0] || '').replace(/</g, ' ').trim();
  const givenNames = (nameRaw[1] || '').replace(/</g, ' ').trim();

  return {
    valid: Object.values(checks).every(Boolean),
    format: 'TD3',
    issuingState: l1.slice(2, 5).replace(/</g, ''),
    documentType: l1.slice(0, 2).replace(/</g, ''),
    surname,
    givenNames,
    documentNumber: docNumber.replace(/</g, ''),
    nationality: nationality.replace(/</g, ''),
    birthDate,
    sex,
    expiryDate,
    checks
  };
}

/**
 * Parse and validate an ICAO 9303 TD1 (3 lines x 30 chars) ID Card MRZ.
 * @param {string} line1
 * @param {string} line2
 * @param {string} line3
 */
function validateTD1(line1, line2, line3) {
  const l1 = String(line1 || '').trim().toUpperCase();
  const l2 = String(line2 || '').trim().toUpperCase();
  const l3 = String(line3 || '').trim().toUpperCase();
  if (l1.length !== 30 || l2.length !== 30 || l3.length !== 30) {
    return { valid: false, format: 'TD1', error: 'TD1 MRZ requires three lines of exactly 30 characters each.' };
  }

  const docNumber = l1.slice(5, 14);
  const docNumberCd = l1[14];
  const birthDate = l2.slice(0, 6);
  const birthDateCd = l2[6];
  const sex = l2[7];
  const expiryDate = l2.slice(8, 14);
  const expiryDateCd = l2[14];
  const nationality = l2.slice(15, 18);
  const compositeCd = l2[29];
  const compositeSource = l1.slice(5, 30) + l2.slice(0, 7) + l2.slice(8, 15) + l2.slice(18, 29);

  const checks = {
    documentNumber: verifyCheckDigit(docNumber, docNumberCd),
    birthDate: verifyCheckDigit(birthDate, birthDateCd),
    expiryDate: verifyCheckDigit(expiryDate, expiryDateCd),
    composite: verifyCheckDigit(compositeSource, compositeCd)
  };

  const nameRaw = l3.split('<<');
  const surname = (nameRaw[0] || '').replace(/</g, ' ').trim();
  const givenNames = (nameRaw[1] || '').replace(/</g, ' ').trim();

  return {
    valid: Object.values(checks).every(Boolean),
    format: 'TD1',
    issuingState: l1.slice(2, 5).replace(/</g, ''),
    documentType: l1.slice(0, 2).replace(/</g, ''),
    surname,
    givenNames,
    documentNumber: docNumber.replace(/</g, ''),
    nationality: nationality.replace(/</g, ''),
    birthDate,
    sex,
    expiryDate,
    checks
  };
}

module.exports = {
  computeCheckDigit,
  verifyCheckDigit,
  validateTD3,
  validateTD1
};
