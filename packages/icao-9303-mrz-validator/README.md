# icao-9303-mrz-validator

Zero-dependency **ICAO Doc 9303** Machine Readable Zone (MRZ) check digit calculator and parser for **TD3 passports (2×44)** and **TD1 ID cards (3×30)**.

- **Live Online Browser Tester (100% client-side, zero upload)**: [Filzra Free ICAO 9303 MRZ Validator](https://www.filzra.com/en/mrz-tool/)
- **Companion Free Compliance Tools**: [IBAN & SWIFT Validator](https://www.filzra.com/en/iban-tool/) · [CR80 / ID-3 300DPI Calculator](https://www.filzra.com/en/dpi-tool/) · [All Browser DevTools](https://www.filzra.com/en/tools/)

## Install

```bash
npm install icao-9303-mrz-validator
```

## Quick Start

```js
const { computeCheckDigit, validateTD3, validateTD1 } = require('icao-9303-mrz-validator');

// 1. Compute a single 7-3-1 Modulo-10 check digit
console.log(computeCheckDigit('L898902C3')); // => "6"

// 2. Validate an ICAO 9303 TD3 Passport MRZ
const passport = validateTD3(
  'P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<',
  'L898902C36UTO7408122F1204159ZE184226B<<<<<10'
);
console.log(passport.valid); // => true
console.log(passport.checks);
// => { documentNumber: true, birthDate: true, expiryDate: true, personalNumber: true, composite: true }

// 3. Validate an ICAO 9303 TD1 ID Card MRZ
const idCard = validateTD1(
  'I<UTOD231458907<<<<<<<<<<<<<<<',
  '7408122F1204159UTO<<<<<<<<<<<6',
  'ERIKSSON<<ANNA<MARIA<<<<<<<<<<'
);
console.log(idCard.valid); // => true
```

## How the 7-3-1 Modulo-10 Algorithm Works

1. Map each character: `0–9` → `0–9`, `A–Z` → `10–35`, filler `<` → `0`.
2. Multiply each character value by repeating weights `7, 3, 1, 7, 3, 1, ...`.
3. Sum all products and take `sum % 10`.

Need to inspect MRZ fields visually or test OCR-B formatting without installing Node? Try the browser-based [Filzra MRZ Generator & Checksum Validator](https://www.filzra.com/en/mrz-tool/).

## License

MIT
