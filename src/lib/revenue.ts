/**
 * Revenue reporting helpers — Admin → Revenue.
 *
 * The shop's rule: money counts as revenue **only** once an order reaches the
 * delivered stage ("Order Dispatched", stored as `enquiries.status = 'closed'`),
 * and it is filed under the day the shop delivered it (`dispatched_at`, stamped
 * by `updateOrderStatus()` in `src/lib/queries.ts`).
 *
 * Everything here is pure and timezone-pinned to the UK:
 *  • day keys are `YYYY-MM-DD` strings, so grouping never drifts with DST;
 *  • the calendar grid is built with UTC arithmetic on those keys, because only
 *    the *label* of a day matters — no order timestamp is converted twice.
 */

import { formatPrice, type AdminOrder } from "@/lib/data";
import type { OrderClientType } from "@/lib/order-items";

/** Same timezone the rest of the panel formats dates in. */
const UK_TIME_ZONE = "Europe/London";

/** Monday-first weekday labels above the calendar grid. */
export const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Full names, used in screen-reader labels. */
export const weekdayNames = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

/** One delivered order, in the shape the calendar and the table render. */
export interface RevenueOrder {
  id: string;
  /** Customer-facing reference, e.g. ORD-3F9C2A. */
  reference: string;
  name: string;
  clientType: OrderClientType;
  /** "General" or "Commercial". */
  clientTypeLabel: string;
  totalPence: number;
  /** Already-formatted amount, e.g. "£15.00". */
  total: string;
  /** Units ordered on every line added together. */
  itemCount: number;
  /** ISO timestamp the order was marked delivered. */
  deliveredAt: string;
  /** `2026-12-05` in UK time — the calendar day this order is filed under. */
  dayKey: string;
}

/** Totals for one day, one month or the whole report. */
export interface RevenueTotals {
  totalPence: number;
  generalPence: number;
  commercialPence: number;
  /** How many delivered orders make up the total. */
  orderCount: number;
  /** How many individual items were cleaned. */
  itemCount: number;
}

/** `YYYY-MM-DD` for an ISO timestamp in UK time ("" when unparseable). */
export function ukDayKey(isoDate: string): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) return "";

  // en-CA renders as YYYY-MM-DD, which compares and sorts like a date string.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: UK_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Today's `YYYY-MM-DD` in UK time — the day the calendar opens on. */
export function todayDayKey(): string {
  return ukDayKey(new Date().toISOString());
}

/** Split a `YYYY-MM-DD` key into numbers (month is 1–12, not 0-based). */
export function parseDayKey(dayKey: string): {
  year: number;
  month: number;
  day: number;
} {
  const [year, month, day] = dayKey.split("-").map(Number);

  return { year, month, day };
}

/** An Admin → Orders row, or `null` when it is not delivered yet. */
export function toRevenueOrder(order: AdminOrder): RevenueOrder | null {
  if (!order.deliveredAt) return null;

  const dayKey = ukDayKey(order.deliveredAt);
  if (!dayKey) return null;

  return {
    id: order.id,
    reference: order.reference,
    name: order.name,
    clientType: order.clientType,
    clientTypeLabel: order.clientTypeLabel,
    totalPence: order.totalPence,
    total: order.total,
    itemCount: order.totalQuantity,
    deliveredAt: order.deliveredAt,
    dayKey,
  };
}

/** Money + counts for any list of delivered orders. */
export function revenueTotals(orders: readonly RevenueOrder[]): RevenueTotals {
  return orders.reduce<RevenueTotals>(
    (totals, order) => {
      totals.totalPence += order.totalPence;
      totals.itemCount += order.itemCount;
      totals.orderCount += 1;

      if (order.clientType === "commercial") {
        totals.commercialPence += order.totalPence;
      } else {
        totals.generalPence += order.totalPence;
      }

      return totals;
    },
    {
      totalPence: 0,
      generalPence: 0,
      commercialPence: 0,
      orderCount: 0,
      itemCount: 0,
    },
  );
}

/** Orders keyed by UK day, newest delivery first inside each day. */
export function groupByDay(
  orders: readonly RevenueOrder[],
): Record<string, RevenueOrder[]> {
  const grouped: Record<string, RevenueOrder[]> = {};

  for (const order of orders) {
    (grouped[order.dayKey] ??= []).push(order);
  }

  for (const day of Object.keys(grouped)) {
    grouped[day].sort((a, b) => b.deliveredAt.localeCompare(a.deliveredAt));
  }

  return grouped;
}

export interface CalendarDay {
  /** `2026-12-05`. */
  dayKey: string;
  dayOfMonth: number;
}

/** One row of the grid; `null` pads the empty cells before/after the month. */
export type CalendarWeek = (CalendarDay | null)[];

export interface CalendarMonth {
  year: number;
  /** 1–12. */
  month: number;
  /** "December 2026". */
  label: string;
  weeks: CalendarWeek[];
}

/** Days in a month, using UTC so nothing is lost to a DST switch. */
function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** 0 = Monday … 6 = Sunday for a `YYYY-MM-DD` key. */
function weekdayIndex(dayKey: string): number {
  const { year, month, day } = parseDayKey(dayKey);
  // getUTCDay: 0 = Sunday. The grid starts on Monday, so Sunday becomes 6.
  return (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
}

/** "December 2026". */
export function monthLabel(year: number, month: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

/**
 * Month grid for the calendar: Monday-first, whole weeks, `null` padding so
 * every week has seven cells and the rows line up under the weekday labels.
 */
export function buildCalendarMonth(
  year: number,
  month: number,
): CalendarMonth {
  const total = daysInMonth(year, month);
  const monthKey = String(month).padStart(2, "0");
  const leading = weekdayIndex(`${year}-${monthKey}-01`);

  const cells: (CalendarDay | null)[] = Array.from(
    { length: leading },
    () => null,
  );

  for (let day = 1; day <= total; day += 1) {
    cells.push({
      dayKey: `${year}-${monthKey}-${String(day).padStart(2, "0")}`,
      dayOfMonth: day,
    });
  }

  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: CalendarWeek[] = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }

  return { year, month, label: monthLabel(year, month), weeks };
}

/** Step a `{ year, month }` pair by ±n months, rolling the year over. */
export function shiftMonth(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const zeroBased = month - 1 + delta;

  return {
    year: year + Math.floor(zeroBased / 12),
    month: (((zeroBased % 12) + 12) % 12) + 1,
  };
}

/** `2026-12-05` → "5 December 2026". */
export function formatDayLabel(dayKey: string): string {
  const { year, month, day } = parseDayKey(dayKey);

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** `2026-12-05` → "Friday 5 December 2026". */
export function formatDayHeading(dayKey: string): string {
  const { year, month, day } = parseDayKey(dayKey);

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** Compact amount for the calendar cells, e.g. `£12` / `£1.2k`. */
export function formatCompactAmount(pence: number): string {
  const pounds = pence / 100;

  if (pounds >= 1000) {
    const thousands = pounds / 1000;
    const compact =
      thousands >= 10 ? Math.round(thousands) : Math.round(thousands * 10) / 10;

    return `£${compact}k`;
  }

  return `£${Math.round(pounds)}`;
}

/** Full money formatting for the summary boxes and the table. */
export function formatAmount(pence: number): string {
  return formatPrice(pence);
}
