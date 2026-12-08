import { describe, it, expect } from 'vitest';
import { parseNumber } from '../src/parseNumber.js';

describe('parseNumber', () => {
  describe('given a numeric cell', () => {
    it.each([
      ['42', 42],
      ['1.46 m', 1.46],
      ['1.46 m (4 ft 9+1⁄2 in)', 1.46],
      ['2.09 m[12]', 2.09],
      ['1,234,567', 1234567],
      ['12.5 %', 12.5],
      ['\u22123.2', -3.2],
    ])('reads "%s" as %d', (input, expected) => {
      expect(parseNumber(input)).toBe(expected);
    });
  });

  describe('given a non-numeric cell', () => {
    it.each(['', 'Nancy Voorhees', '20 May 1922', '1925-09-13', 'n/a'])(
      'returns null for "%s"',
      (input) => {
        expect(parseNumber(input)).toBeNull();
      },
    );
  });
});
