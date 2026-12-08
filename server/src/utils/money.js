/**
 * Converts a rupee amount (number or numeric string) into integer paise.
 * Avoids floating-point drift by rounding at 1e-6 precision boundaries.
 */
export function toPaise(value) {
  if (value === null || value === undefined || value === '') {
    return NaN;
  }
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(num)) {
    return NaN;
  }
  return Math.round((num + Number.EPSILON) * 100);
}

/**
 * Converts integer paise back to a 2-decimal rupee number.
 */
export function fromPaise(paise) {
  const safe = Number.isFinite(paise) ? Math.trunc(paise) : 0;
  return Number((safe / 100).toFixed(2));
}

/**
 * Formats integer paise as an INR string for human-readable explanations.
 */
export function formatINR(paise) {
  const rupees = fromPaise(paise);
  const absFormatted = Math.abs(rupees).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return rupees < 0 ? `-₹${absFormatted}` : `₹${absFormatted}`;
}

/**
 * Returns current month string in YYYY-MM format.
 */
export function getCurrentMonthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Parses YYYY-MM into UTC start/end Date bounds for month-scoped queries.
 */
export function getMonthDateRange(monthKey) {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(String(monthKey || ''));
  if (!match) return null;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const start = new Date(Date.UTC(year, monthIdx, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, monthIdx + 1, 1, 0, 0, 0, 0));
  return { start, end, monthKey: `${match[1]}-${match[2]}` };
}
