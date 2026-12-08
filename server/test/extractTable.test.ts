import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { extractChartData } from '../src/extractTable.js';

const fixture = (name: string) =>
  readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');

describe('extractChartData', () => {
  describe('given a Wikipedia record-progression page', () => {
    const data = extractChartData(fixture('high-jump.html'));

    it('ignores non-wikitable tables such as infoboxes', () => {
      expect(data.title).toBe("Women's high jump world record progression");
    });

    it('picks the first numeric column', () => {
      expect(data.column).toBe('Height');
    });

    it('returns every value in order, without units or footnotes', () => {
      expect(data.values).toEqual([1.46, 1.485, 1.524, 2.09]);
    });

    it('labels each point with the neighbouring text column', () => {
      expect(data.labels).toEqual([
        'Nancy Voorhees',
        'Elizabeth Stine',
        'Ethel Catherwood',
        'Stefka Kostadinova',
      ]);
    });
  });

  describe('given a table that uses rowspan', () => {
    it('keeps later cells in their correct columns', () => {
      // "Rome" spans two rows. Without rowspan handling, "2.10" in the last
      // row would slide left into the Venue column and be lost.
      const html = `<table class="wikitable">
        <tr><th>Venue</th><th>Height</th></tr>
        <tr><td rowspan="2">Rome</td><td>2.00</td></tr>
        <tr><td>2.10</td></tr>
      </table>`;

      const data = extractChartData(html);

      expect(data.column).toBe('Height');
      expect(data.values).toEqual([2.0, 2.1]);
      expect(data.labels).toEqual(['Rome', 'Rome']);
    });
  });

  describe('given a page with no numeric table', () => {
    it('throws a helpful error', () => {
      expect(() => extractChartData(fixture('no-numbers.html'))).toThrow(
        /No table with a numeric column/,
      );
    });
  });
});
