/**
 * Turns a table cell's text into a number, or null when the cell is not numeric.
 *
 * Wikipedia cells are noisy, so before parsing we strip:
 *   - footnote markers such as "[1]" or "[note 2]"
 *   - parenthesised conversions such as "1.46 m (4 ft 9 in)"
 *
 * What is left must be a single number with an optional short unit
 * ("1.46 m", "12.5 %", "1,234"). Anything else - dates like "1922-08-20"
 * or "18 August 1922", names, empty cells - returns null, so those
 * columns are not mistaken for numeric ones.
 */
const NUMBER_WITH_UNIT = /^([-+\u2212]?\d+(?:,\d{3})*(?:\.\d+)?)\s*([a-zA-Z%]{0,3})$/;

export function parseNumber(raw: string): number | null {
  const text = raw
    .replace(/\[[^\]]*\]/g, '') // footnotes
    .replace(/\([^)]*\)/g, '') // conversions / notes in brackets
    .replace(/\u00a0/g, ' ') // non-breaking spaces
    .trim();

  const match = NUMBER_WITH_UNIT.exec(text);
  if (!match) return null;

  // Wikipedia sometimes uses the real minus sign (U+2212) instead of "-".
  const value = Number(match[1].replace(/,/g, '').replace('\u2212', '-'));
  return Number.isFinite(value) ? value : null;
}
