const MONTH_YEAR = /^([A-Za-z]{3,})\s+(\d{4})$/i;

function parseMonthYear(value: string): Date | null {
  const match = value.trim().match(MONTH_YEAR);
  if (!match) return null;
  const date = new Date(`${match[1]} ${match[2]}`);
  return isNaN(date.getTime()) ? null : date;
}

/** Format a job date range for display (e.g. "Jul 2022 - Present" → "2.5+ yrs"). */
export function getYearsOfService(dateRange: string): string | null {
  const parts = dateRange.trim().split(/\s*-\s*/);
  if (parts.length < 2) return null;

  const startDate = parseMonthYear(parts[0]);
  if (!startDate) return null;

  // Rejoin segments after the first hyphen so "May - 2026" becomes "May 2026".
  const endPart = parts.slice(1).join(' ').trim();
  const isPresent = /^present$/i.test(endPart);
  const endDate = isPresent ? new Date() : parseMonthYear(endPart.replace(/\s+/g, ' '));
  if (!endDate) return null;

  const totalMonths =
    (endDate.getFullYear() - startDate.getFullYear()) * 12 +
    (endDate.getMonth() - startDate.getMonth());
  const yearsDecimal = totalMonths / 12;

  if (totalMonths < 12) return `${totalMonths} mo`;
  if (yearsDecimal === 1) return '1 yr';
  const suffix = isPresent ? '+ yrs' : ' yrs';
  const rounded = Math.round(yearsDecimal * 10) / 10;
  return rounded % 1 === 0 ? `${Math.floor(rounded)}${suffix}` : `${rounded}${suffix}`;
}
