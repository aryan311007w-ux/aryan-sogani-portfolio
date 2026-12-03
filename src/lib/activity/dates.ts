export const ACTIVITY_TIMEZONE = "Asia/Kolkata" as const;

// Asia/Kolkata operates at fixed UTC+05:30 year-round (no DST transitions).
const IST_OFFSET_SECONDS = 5 * 3600 + 30 * 60;
const IST_OFFSET_MS = IST_OFFSET_SECONDS * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const HISTORICAL_SNAPSHOT_ANCHOR_DATE = "2026-11-30" as const;
export const HISTORICAL_SNAPSHOT_HUMAN_DATE = "November 30, 2026" as const;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const LONG_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const WEEKDAY_LABELS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

function formatUtcDateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${padTwo(date.getUTCMonth() + 1)}-${padTwo(date.getUTCDate())}`;
}

export function isValidIsoDateKey(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  return formatUtcDateKey(parsed) === value;
}

export function parseIsoDateKeyToUtcMidnightMs(dateKey: string): number {
  if (!isValidIsoDateKey(dateKey)) {
    throw new RangeError(`Invalid calendar date key "${dateKey}". Expected YYYY-MM-DD.`);
  }
  const [yearStr, monthStr, dayStr] = dateKey.split("-");
  return Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
}

/**
 * Normalizes a Unix epoch timestamp (in seconds) to an Asia/Kolkata (UTC+05:30)
 * calendar date key (`YYYY-MM-DD`). Deterministic across servers and browsers.
 */
export function unixSecondsToKolkataDateKey(epochSeconds: number): string {
  if (!Number.isFinite(epochSeconds) || epochSeconds < 0) {
    throw new RangeError(`Invalid Unix epoch seconds "${epochSeconds}".`);
  }
  const shiftedMs = Math.trunc(epochSeconds) * 1000 + IST_OFFSET_MS;
  return formatUtcDateKey(new Date(shiftedMs));
}

/**
 * Normalizes an explicit ISO-8601 datetime string (with offset or `Z`)
 * to an Asia/Kolkata (UTC+05:30) calendar date key (`YYYY-MM-DD`).
 */
export function isoTimestampToKolkataDateKey(isoTimestamp: string): string {
  if (
    typeof isoTimestamp !== "string" ||
    !/(?:Z|[+-]\d{2}:\d{2})$/.test(isoTimestamp.trim())
  ) {
    throw new RangeError(
      `Timestamp "${isoTimestamp}" must include an explicit UTC offset or "Z".`
    );
  }
  const parsedMs = Date.parse(isoTimestamp);
  if (!Number.isFinite(parsedMs)) {
    throw new RangeError(`Invalid ISO timestamp "${isoTimestamp}".`);
  }
  return formatUtcDateKey(new Date(parsedMs + IST_OFFSET_MS));
}

export function formatShortHumanDate(dateKey: string): string {
  const ms = parseIsoDateKeyToUtcMidnightMs(dateKey);
  const d = new Date(ms);
  return `${d.getUTCDate()} ${SHORT_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function formatLongHumanDate(dateKey: string): string {
  const ms = parseIsoDateKeyToUtcMidnightMs(dateKey);
  const d = new Date(ms);
  return `${LONG_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/**
 * Deterministic UTC+05:30 timestamp label safe across SSR and client hydration
 * (e.g., "2026-11-30T00:00:00Z" -> "30 Nov 2026, 05:30 IST").
 */
export function formatKolkataDateTimeLabel(isoTimestamp: string): string {
  const parsedMs = Date.parse(isoTimestamp);
  if (!Number.isFinite(parsedMs)) {
    throw new RangeError(`Invalid ISO timestamp "${isoTimestamp}".`);
  }
  const shifted = new Date(parsedMs + IST_OFFSET_MS);
  const day = shifted.getUTCDate();
  const month = SHORT_MONTHS[shifted.getUTCMonth()] ?? "";
  const year = shifted.getUTCFullYear();
  const hours = padTwo(shifted.getUTCHours());
  const minutes = padTwo(shifted.getUTCMinutes());
  return `${day} ${month} ${year}, ${hours}:${minutes} IST`;
}

/**
 * Parses GeeksforGeeks practiceapi submission timestamps (observed as "YYYY-MM-DD HH:mm:ss"
 * or ISO timestamps) and returns an Asia/Kolkata calendar date key, or null if malformed.
 */
export function parseGfgSubtimeToKolkataDateKey(
  rawSubtime: string
): string | null {
  const trimmed = rawSubtime.trim();
  if (!trimmed) return null;

  if (/(?:Z|[+-]\d{2}:\d{2})$/.test(trimmed)) {
    try {
      return isoTimestampToKolkataDateKey(trimmed);
    } catch {
      return null;
    }
  }

  const spaceMatch = /^(\d{4}-\d{2}-\d{2})[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.exec(
    trimmed
  );
  if (spaceMatch && spaceMatch[1] && isValidIsoDateKey(spaceMatch[1])) {
    return spaceMatch[1];
  }

  if (isValidIsoDateKey(trimmed)) {
    return trimmed;
  }

  return null;
}

export function getCurrentKolkataDateAndYear(
  now: Date = new Date()
): { dateKey: string; year: number } {
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  return {
    dateKey: formatUtcDateKey(shifted),
    year: shifted.getUTCFullYear(),
  };
}

export interface CalendarSlot {
  date: string;
  humanLabel: string;
  weekdayIndex: number; // 0 = Sun .. 6 = Sat
  weekIndex: number; // 0 .. weekCount - 1
}

export interface CalendarMonthHeader {
  label: string;
  weekIndex: number;
}

export interface RollingCalendarModel {
  timezone: typeof ACTIVITY_TIMEZONE;
  startDate: string;
  endDate: string;
  totalDays: number;
  weekCount: number;
  slots: CalendarSlot[];
  gridCells: (CalendarSlot | null)[]; // length = weekCount * 7, ordered column-major (weekIndex * 7 + weekdayIndex)
  monthHeaders: CalendarMonthHeader[];
}

export function buildRollingCalendarModel(
  endDateKey: string = HISTORICAL_SNAPSHOT_ANCHOR_DATE,
  totalDays = 365
): RollingCalendarModel {
  if (!Number.isInteger(totalDays) || totalDays < 1) {
    throw new RangeError(`totalDays must be a positive integer; received ${totalDays}.`);
  }

  const endMs = parseIsoDateKeyToUtcMidnightMs(endDateKey);
  const startMs = endMs - (totalDays - 1) * DAY_MS;
  const startDate = formatUtcDateKey(new Date(startMs));
  const leadingPad = new Date(startMs).getUTCDay(); // 0 = Sun .. 6 = Sat
  const totalGridPositions = leadingPad + totalDays;
  const weekCount = Math.ceil(totalGridPositions / 7);

  const slots: CalendarSlot[] = [];
  const gridCells: (CalendarSlot | null)[] = Array.from(
    { length: weekCount * 7 },
    () => null
  );

  const monthHeaders: CalendarMonthHeader[] = [];
  let lastLabeledWeek = -99;

  for (let i = 0; i < totalDays; i += 1) {
    const currentDate = new Date(startMs + i * DAY_MS);
    const dateKey = formatUtcDateKey(currentDate);
    const position = leadingPad + i;
    const weekIndex = Math.floor(position / 7);
    const weekdayIndex = position % 7;

    const slot: CalendarSlot = {
      date: dateKey,
      humanLabel: formatShortHumanDate(dateKey),
      weekdayIndex,
      weekIndex,
    };

    slots.push(slot);
    gridCells[weekIndex * 7 + weekdayIndex] = slot;

    const isMonthStart = currentDate.getUTCDate() === 1;
    if ((i === 0 || isMonthStart) && weekIndex - lastLabeledWeek >= 3) {
      const monthName = SHORT_MONTHS[currentDate.getUTCMonth()] ?? "";
      monthHeaders.push({ label: monthName, weekIndex });
      lastLabeledWeek = weekIndex;
    }
  }

  return {
    timezone: ACTIVITY_TIMEZONE,
    startDate,
    endDate: endDateKey,
    totalDays,
    weekCount,
    slots,
    gridCells,
    monthHeaders,
  };
}
