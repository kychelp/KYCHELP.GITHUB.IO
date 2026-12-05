export interface MRZCheckResults {
  documentNumber: boolean;
  birthDate: boolean;
  expiryDate: boolean;
  personalNumber?: boolean;
  composite: boolean;
}

export interface MRZValidationResult {
  valid: boolean;
  format: 'TD3' | 'TD1';
  error?: string;
  issuingState?: string;
  documentType?: string;
  surname?: string;
  givenNames?: string;
  documentNumber?: string;
  nationality?: string;
  birthDate?: string;
  sex?: string;
  expiryDate?: string;
  checks?: MRZCheckResults;
}

export function computeCheckDigit(input: string): string;
export function verifyCheckDigit(field: string, checkDigit: string): boolean;
export function validateTD3(line1: string, line2: string): MRZValidationResult;
export function validateTD1(line1: string, line2: string, line3: string): MRZValidationResult;
