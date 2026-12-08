import * as cheerio from 'cheerio';
import { parseNumber } from './parseNumber.js';

/** The data the client needs to draw the chart. */
export interface ChartData {
  title: string; // table caption or page heading
  column: string; // header of the numeric column we plot
  labels: string[]; // x-axis label for each point
  values: number[]; // y-axis values
}

/** A column counts as numeric when at least this share of its non-empty cells are numbers. */
const NUMERIC_THRESHOLD = 0.8;

/**
 * Converts an HTML table into a plain grid of strings.
 *
 * rowspan / colspan are expanded by copying the cell into every slot it
 * covers. Without this, columns shift left in rows that sit under a
 * rowspan cell, and the values end up in the wrong column.
 */
function tableToGrid($: cheerio.CheerioAPI, table: cheerio.Cheerio<any>): string[][] {
  const grid: string[][] = [];

  table.find('tr').each((rowIndex, tr) => {
    grid[rowIndex] ??= [];
    let col = 0;

    $(tr)
      .children('th, td')
      .each((_, cell) => {
        // Skip slots already filled by a rowspan from a row above.
        while (grid[rowIndex][col] !== undefined) col++;

        const text = $(cell).text().replace(/\s+/g, ' ').trim();
        const rowspan = Number($(cell).attr('rowspan')) || 1;
        const colspan = Number($(cell).attr('colspan')) || 1;

        for (let r = 0; r < rowspan; r++) {
          grid[rowIndex + r] ??= [];
          for (let c = 0; c < colspan; c++) grid[rowIndex + r][col + c] = text;
        }
        col += colspan;
      });
  });

  return grid;
}

/** Index of the first column whose body cells are mostly numbers, or -1. */
function findNumericColumn(body: string[][], width: number): number {
  for (let col = 0; col < width; col++) {
    const cells = body.map((row) => row[col] ?? '').filter((text) => text !== '');
    if (cells.length === 0) continue;
    const numeric = cells.filter((text) => parseNumber(text) !== null).length;
    if (numeric / cells.length >= NUMERIC_THRESHOLD) return col;
  }
  return -1;
}

/**
 * Scans the page for the first table that has a numeric column and returns
 * that column's values ready for plotting.
 *
 * Throws when no suitable table exists, so the API can answer with a clear error.
 */
export function extractChartData(html: string): ChartData {
  const $ = cheerio.load(html);
  // "wikitable" is the class Wikipedia uses for content tables; layout/infobox tables don't have it.
  const tables = $('table.wikitable').toArray();

  for (const element of tables) {
    const table = $(element);
    // Drop footnote superscripts so "[1]" never reaches the cell text.
    table.find('sup.reference, style').remove();

    const grid = tableToGrid($, table);
    if (grid.length < 2) continue;

    const [header, ...body] = grid;
    const columnIndex = findNumericColumn(body, header.length);
    if (columnIndex === -1) continue;

    // Use the first other column (e.g. athlete name or year) as the x-axis label.
    const labelIndex = columnIndex === 0 ? 1 : 0;
    const labels: string[] = [];
    const values: number[] = [];

    body.forEach((row, i) => {
      const value = parseNumber(row[columnIndex] ?? '');
      if (value === null) return; // skip rows we can't plot
      labels.push(row[labelIndex] || `Row ${i + 1}`);
      values.push(value);
    });

    const caption = table.find('caption').first().text().trim();
    return {
      title: caption || $('h1').first().text().trim() || 'Wikipedia table',
      column: header[columnIndex] || `Column ${columnIndex + 1}`,
      labels,
      values,
    };
  }

  throw new Error('No table with a numeric column was found on this page');
}
