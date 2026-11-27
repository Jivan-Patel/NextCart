export type DateRange = {
  start: Date;
  end: Date;
};

function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function startOfUtcWeek(date: Date) {
  const day = date.getUTCDay();
  const offset = day === 0 ? 6 : day - 1;
  return addDays(startOfUtcDay(date), -offset);
}

export function getTodayRange(now = new Date()): DateRange {
  return { start: startOfUtcDay(now), end: now };
}

export function getYesterdayRange(now = new Date()): DateRange {
  const today = startOfUtcDay(now);
  return { start: addDays(today, -1), end: today };
}

export function getThisWeekRange(now = new Date()): DateRange {
  return { start: startOfUtcWeek(now), end: now };
}

export function getLastWeekRange(now = new Date()): DateRange {
  const thisWeek = startOfUtcWeek(now);
  return { start: addDays(thisWeek, -7), end: thisWeek };
}

export function getThisMonthRange(now = new Date()): DateRange {
  return {
    start: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)),
    end: now,
  };
}

export function getAllTimeRange(): DateRange {
  return { start: new Date("1970-01-01T00:00:00.000Z"), end: new Date("2999-12-31T23:59:59.999Z") };
}

export function getLastNDaysRange(days: number, now = new Date()): DateRange {
  return { start: addDays(startOfUtcDay(now), -(days - 1)), end: now };
}
