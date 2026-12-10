import { CATALOGUE_START, type Filter, filterWhere } from "./filter.ts";

export type CalendarHeatmapRow = {
  day: string;
  events: number;
  strongest: number;
  median_depth: number;
};

export type CalendarCell = CalendarHeatmapRow & {
  date: Date;
  week: number;
  weekday: number;
  level: 0 | 1 | 2 | 3 | 4;
};

export function calendarHeatmapQuery(filter: Filter, year: number): string {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) throw new Error("Invalid calendar year");
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;
  const bounded: Filter = {
    ...filter,
    from: filter.from && filter.from > start ? filter.from : start,
    to: filter.to && filter.to < end ? filter.to : end,
  };
  return `
    SELECT strftime(time, '%Y-%m-%d') AS day,
           count(*) AS events,
           max(mag) AS strongest,
           median(depth_km) AS median_depth
    FROM quakes ${filterWhere(bounded)}
    GROUP BY 1 ORDER BY 1
  `;
}

export function calendarYears(latest = new Date().getUTCFullYear()): number[] {
  const first = Number(CATALOGUE_START.slice(0, 4));
  return Array.from({ length: latest - first + 1 }, (_, index) => latest - index);
}

export function calendarCells(year: number, rows: CalendarHeatmapRow[]): CalendarCell[] {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  const max = Math.max(0, ...rows.map((row) => row.events));
  const start = new Date(Date.UTC(year, 0, 1));
  const days = Math.round((Date.UTC(year + 1, 0, 1) - start.getTime()) / 86_400_000);

  return Array.from({ length: days }, (_, ordinal) => {
    const date = new Date(start.getTime() + ordinal * 86_400_000);
    const day = date.toISOString().slice(0, 10);
    const row = byDay.get(day) ?? { day, events: 0, strongest: 0, median_depth: 0 };
    const ratio = max ? Math.sqrt(row.events / max) : 0;
    const level = row.events ? Math.max(1, Math.ceil(ratio * 4)) : 0;
    return {
      ...row,
      date,
      week: Math.floor((ordinal + start.getUTCDay()) / 7),
      weekday: date.getUTCDay(),
      level: level as CalendarCell["level"],
    };
  });
}
