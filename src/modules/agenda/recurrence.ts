export type RecurrenceFrequency =
  | "daily"
  | "weekly"
  | "biweekly"
  | "triweekly"
  | "monthly"
  | "custom";

function formatUtcDateKey(date: Date): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Anonymous Gregorian algorithm for Easter Sunday (UTC).
 */
function getEasterSundayUtc(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day, 15, 0, 0));
}

function addUtcDays(date: Date, delta: number): Date {
  const d = new Date(date.getTime());
  d.setUTCDate(d.getUTCDate() + delta);
  return d;
}

/**
 * Returns a Set of YYYY-MM-DD national Brazilian holidays for a given year.
 */
export function getBrazilNationalHolidays(year: number): Set<string> {
  const easter = getEasterSundayUtc(year);
  const fixed = [
    `${year}-01-01`, // Confraternização Universal
    `${year}-04-21`, // Tiradentes
    `${year}-05-01`, // Dia do Trabalho
    `${year}-09-07`, // Independência do Brasil
    `${year}-10-12`, // Nossa Senhora Aparecida
    `${year}-11-02`, // Finados
    `${year}-11-15`, // Proclamação da República
    `${year}-11-20`, // Dia da Consciência Negra
    `${year}-12-25`, // Natal
  ];
  const movable = [
    formatUtcDateKey(addUtcDays(easter, -48)), // Carnaval (segunda)
    formatUtcDateKey(addUtcDays(easter, -47)), // Carnaval (terça)
    formatUtcDateKey(addUtcDays(easter, -2)), // Sexta-feira Santa
    formatUtcDateKey(addUtcDays(easter, 60)), // Corpus Christi
  ];
  return new Set([...fixed, ...movable]);
}

function buildHolidaySet(
  startYear: number,
  extraHolidayDateKeys: string[] = []
): Set<string> {
  const set = new Set<string>(extraHolidayDateKeys);
  for (let y = startYear - 1; y <= startYear + 3; y++) {
    for (const h of getBrazilNationalHolidays(y)) {
      set.add(h);
    }
  }
  return set;
}

function isNonBusinessDay(date: Date, holidaySet: Set<string>): boolean {
  const dow = date.getUTCDay();
  if (dow === 0 || dow === 6) return true; // Domingo ou Sábado
  return holidaySet.has(formatUtcDateKey(date));
}

function advanceBusinessDays(
  fromDate: Date,
  businessDays: number,
  holidaySet: Set<string>
): Date {
  let cursor = new Date(fromDate.getTime());
  let remaining = businessDays;
  let guard = 0;
  while (remaining > 0 && guard < 1000) {
    cursor = addUtcDays(cursor, 1);
    if (!isNonBusinessDay(cursor, holidaySet)) {
      remaining--;
    }
    guard++;
  }
  return cursor;
}

function snapToNextBusinessDay(date: Date, holidaySet: Set<string>): Date {
  let cursor = new Date(date.getTime());
  let guard = 0;
  while (isNonBusinessDay(cursor, holidaySet) && guard < 60) {
    cursor = addUtcDays(cursor, 1);
    guard++;
  }
  return cursor;
}

export function computeRecurrenceDates(params: {
  startDate: string;
  frequency: RecurrenceFrequency;
  endType: "until_date" | "no_end";
  untilDate?: string;
  includeNonBusinessDays?: boolean;
  extraHolidayDateKeys?: string[];
  customUnit?: "daily" | "weekly" | "monthly" | "yearly";
  customDayOfWeek?: number;
  customDayOfMonth?: number;
  customMonth?: number;
  customInterval?: number;
}): string[] {
  const {
    startDate,
    frequency,
    endType,
    untilDate,
    includeNonBusinessDays = false,
    extraHolidayDateKeys = [],
    customUnit = "monthly",
    customDayOfWeek,
    customDayOfMonth,
    customMonth,
    customInterval = 1,
  } = params;

  const maxOccurrences =
    frequency === "custom" && customUnit === "yearly"
      ? endType === "no_end"
        ? 5
        : 15
      : endType === "no_end"
        ? 12
        : 52;

  const [y0, m0, d0] = startDate.split("-").map(Number);
  if (!y0 || !m0 || !d0) return [startDate];

  const holidaySet = buildHolidaySet(y0, extraHolidayDateKeys);
  const baseDate = new Date(Date.UTC(y0, m0 - 1, d0, 15, 0, 0));
  const dates: string[] = [];

  if (frequency === "custom") {
    if (customUnit === "daily") {
      const step = Math.max(1, customInterval);
      let cursor = baseDate;
      for (let i = 0; i < maxOccurrences; i++) {
        if (i > 0) {
          cursor = includeNonBusinessDays
            ? addUtcDays(cursor, step)
            : advanceBusinessDays(cursor, step, holidaySet);
        }
        const key = formatUtcDateKey(cursor);
        if (endType === "until_date" && untilDate && key > untilDate) break;
        dates.push(key);
      }
      return dates.length > 0 ? dates : [startDate];
    }

    if (customUnit === "weekly") {
      const baseDow = baseDate.getUTCDay();
      const targetDow =
        customDayOfWeek !== undefined ? customDayOfWeek : baseDow;
      const offsetDays = (targetDow - baseDow + 7) % 7;

      for (let i = 0; i < maxOccurrences; i++) {
        let nextDate = new Date(
          Date.UTC(y0, m0 - 1, d0 + offsetDays + i * 7, 15, 0, 0)
        );
        if (!includeNonBusinessDays) {
          nextDate = snapToNextBusinessDay(nextDate, holidaySet);
        }
        const key = formatUtcDateKey(nextDate);
        if (endType === "until_date" && untilDate && key > untilDate) break;
        if (!dates.includes(key)) dates.push(key);
      }
      return dates.length > 0 ? dates : [startDate];
    }

    if (customUnit === "monthly") {
      const targetDay = Math.min(31, Math.max(1, customDayOfMonth ?? d0));
      const startMonthOffset = targetDay < d0 ? 1 : 0;

      for (let i = 0; i < maxOccurrences; i++) {
        const totalMonth = m0 - 1 + startMonthOffset + i;
        const targetYear = y0 + Math.floor(totalMonth / 12);
        const normMonth = ((totalMonth % 12) + 12) % 12;
        const lastDay = new Date(
          Date.UTC(targetYear, normMonth + 1, 0)
        ).getUTCDate();
        let nextDate = new Date(
          Date.UTC(targetYear, normMonth, Math.min(targetDay, lastDay), 15, 0, 0)
        );
        if (!includeNonBusinessDays) {
          nextDate = snapToNextBusinessDay(nextDate, holidaySet);
        }
        const key = formatUtcDateKey(nextDate);
        if (endType === "until_date" && untilDate && key > untilDate) break;
        dates.push(key);
      }
      return dates.length > 0 ? dates : [startDate];
    }

    if (customUnit === "yearly") {
      const targetMonth = Math.min(12, Math.max(1, customMonth ?? m0));
      const targetDay = Math.min(31, Math.max(1, customDayOfMonth ?? d0));
      const firstYearOffset =
        targetMonth < m0 || (targetMonth === m0 && targetDay < d0) ? 1 : 0;

      for (let i = 0; i < maxOccurrences; i++) {
        const targetYear = y0 + firstYearOffset + i;
        const lastDay = new Date(
          Date.UTC(targetYear, targetMonth, 0)
        ).getUTCDate();
        let nextDate = new Date(
          Date.UTC(
            targetYear,
            targetMonth - 1,
            Math.min(targetDay, lastDay),
            15,
            0,
            0
          )
        );
        if (!includeNonBusinessDays) {
          nextDate = snapToNextBusinessDay(nextDate, holidaySet);
        }
        const key = formatUtcDateKey(nextDate);
        if (endType === "until_date" && untilDate && key > untilDate) break;
        dates.push(key);
      }
      return dates.length > 0 ? dates : [startDate];
    }
  }

  dates.push(startDate);
  let cursor = baseDate;

  for (let i = 1; i < maxOccurrences; i++) {
    let nextDate: Date;

    if (frequency === "monthly") {
      const targetMonth = m0 - 1 + i;
      const targetYear = y0 + Math.floor(targetMonth / 12);
      const normMonth = ((targetMonth % 12) + 12) % 12;
      const lastDay = new Date(
        Date.UTC(targetYear, normMonth + 1, 0)
      ).getUTCDate();
      nextDate = new Date(
        Date.UTC(targetYear, normMonth, Math.min(d0, lastDay), 15, 0, 0)
      );
      if (!includeNonBusinessDays) {
        nextDate = snapToNextBusinessDay(nextDate, holidaySet);
      }
    } else if (includeNonBusinessDays) {
      const calendarDays =
        frequency === "daily"
          ? 1
          : frequency === "biweekly"
            ? 14
            : frequency === "triweekly"
              ? 21
              : 7;
      nextDate = addUtcDays(cursor, calendarDays);
    } else {
      // Business days only (skipping weekends & holidays):
      // 1 week = 5 business days, 2 weeks = 10 business days, 3 weeks = 15 business days
      const businessDays =
        frequency === "daily"
          ? 1
          : frequency === "biweekly"
            ? 10
            : frequency === "triweekly"
              ? 15
              : 5;
      nextDate = advanceBusinessDays(cursor, businessDays, holidaySet);
    }

    cursor = nextDate;
    const key = formatUtcDateKey(nextDate);

    if (endType === "until_date" && untilDate && key > untilDate) {
      break;
    }
    dates.push(key);
  }

  return dates;
}

