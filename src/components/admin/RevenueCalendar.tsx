"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  PoundSterling,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  buildCalendarMonth,
  formatAmount,
  formatCompactAmount,
  formatDayHeading,
  formatDayLabel,
  groupByDay,
  parseDayKey,
  revenueTotals,
  shiftMonth,
  todayDayKey,
  weekdayLabels,
  weekdayNames,
  type RevenueOrder,
} from "@/lib/revenue";
import { cn } from "@/lib/utils";

/**
 * Admin → Revenue: month calendar + the takings for one day.
 *
 * Revenue = orders the shop has marked **Order Dispatched** (delivered), filed
 * under the day they were marked (`dispatched_at`). The server page loads every
 * delivered order once and this component only groups and sums them, so picking
 * a date is instant and needs no round trip.
 *
 * A plain CSS grid rather than a calendar dependency: the admin panel already
 * owns its visual language and a custom grid keeps the bundle small.
 */
export function RevenueCalendar({ orders }: { orders: RevenueOrder[] }) {
  const today = todayDayKey();
  const [selectedDay, setSelectedDay] = useState(today);
  const [view, setView] = useState(() => {
    const { year, month } = parseDayKey(today);
    return { year, month };
  });

  const byDay = useMemo(() => groupByDay(orders), [orders]);
  const month = useMemo(() => buildCalendarMonth(view.year, view.month), [view]);

  const monthPrefix = `${view.year}-${String(view.month).padStart(2, "0")}`;
  const monthOrders = useMemo(
    () => orders.filter((order) => order.dayKey.startsWith(monthPrefix)),
    [orders, monthPrefix],
  );
  const monthTotals = revenueTotals(monthOrders);
  const allTotals = revenueTotals(orders);

  const dayOrders = byDay[selectedDay] ?? [];
  const dayTotals = revenueTotals(dayOrders);

  function stepMonth(delta: number) {
    setView((current) => shiftMonth(current.year, current.month, delta));
  }

  function jumpToToday() {
    const { year, month: currentMonth } = parseDayKey(today);
    setView({ year, month: currentMonth });
    setSelectedDay(today);
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
      {/* Calendar */}
      <section className="rounded-2xl border border-navy/5 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            aria-label="Previous month"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-navy/10 text-navy/60 transition-colors hover:border-teal/40 hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <p className="text-sm font-bold tracking-tight text-navy">
            {month.label}
          </p>

          <button
            type="button"
            onClick={() => stepMonth(1)}
            aria-label="Next month"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-navy/10 text-navy/60 transition-colors hover:border-teal/40 hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1 text-center">
          {weekdayLabels.map((label, index) => (
            <abbr
              key={label}
              title={weekdayNames[index]}
              className="text-[10px] font-semibold uppercase tracking-wide text-navy/35 no-underline"
            >
              {label}
            </abbr>
          ))}
        </div>

        <div className="mt-1 space-y-1">
          {month.weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-7 gap-1">
              {week.map((cell, cellIndex) => {
                if (!cell) {
                  return <span key={`empty-${cellIndex}`} aria-hidden="true" />;
                }

                const cellOrders = byDay[cell.dayKey];
                const cellRevenue = cellOrders
                  ? cellOrders.reduce((sum, order) => sum + order.totalPence, 0)
                  : 0;
                const isSelected = cell.dayKey === selectedDay;
                const isToday = cell.dayKey === today;

                return (
                  <button
                    key={cell.dayKey}
                    type="button"
                    onClick={() => setSelectedDay(cell.dayKey)}
                    aria-pressed={isSelected}
                    aria-label={`${formatDayLabel(cell.dayKey)}${
                      cellRevenue > 0
                        ? ` — ${formatAmount(cellRevenue)} from ${
                            cellOrders.length
                          } order${cellOrders.length === 1 ? "" : "s"}`
                        : " — no revenue"
                    }`}
                    className={cn(
                      "flex h-12 flex-col items-center justify-center rounded-lg text-xs transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-1",
                      isSelected
                        ? "bg-teal text-white shadow-sm shadow-teal/30"
                        : cellRevenue > 0
                          ? "bg-teal/[0.08] font-semibold text-navy hover:bg-teal/15"
                          : "text-navy/60 hover:bg-navy/5",
                      !isSelected && isToday && "ring-1 ring-inset ring-teal/50",
                    )}
                  >
                    <span className="leading-none">{cell.dayOfMonth}</span>

                    {cellRevenue > 0 ? (
                      <span
                        className={cn(
                          "mt-0.5 text-[9px] font-semibold leading-none",
                          isSelected ? "text-white/85" : "text-teal-dark",
                        )}
                      >
                        {formatCompactAmount(cellRevenue)}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <dl className="mt-3 space-y-1 border-t border-navy/5 pt-3 text-xs text-navy/55">
          <div className="flex items-center justify-between gap-2">
            <dt>{month.label}</dt>
            <dd className="font-semibold text-navy">
              {formatAmount(monthTotals.totalPence)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt>All time</dt>
            <dd className="font-semibold text-navy">
              {formatAmount(allTotals.totalPence)}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={jumpToToday}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-navy/10 px-3 py-1.5 text-xs font-semibold text-navy/70 transition-colors hover:border-teal/40 hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          Back to today
        </button>
      </section>

      {/* Selected day */}
      <section className="overflow-hidden rounded-2xl border border-navy/5 bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-navy/5 px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
              Revenue for
            </p>
            <h2 className="mt-0.5 text-base font-bold tracking-tight text-navy">
              {formatDayHeading(selectedDay)}
            </h2>
            <p className="mt-1 text-xs text-navy/50">
              {dayTotals.orderCount === 0
                ? "Nothing marked delivered on this date yet."
                : `${dayTotals.orderCount} delivered order${
                    dayTotals.orderCount === 1 ? "" : "s"
                  } · ${dayTotals.itemCount} item${
                    dayTotals.itemCount === 1 ? "" : "s"
                  } cleaned`}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1.5 text-xs font-semibold text-navy/60">
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            {dayTotals.orderCount} order
            {dayTotals.orderCount === 1 ? "" : "s"}
          </span>
        </div>

        <div className="grid gap-3 p-5 sm:grid-cols-3">
          <RevenueTile
            icon={Wallet}
            label="Total amount"
            value={formatAmount(dayTotals.totalPence)}
            hint="Every order delivered"
          />
          <RevenueTile
            icon={PoundSterling}
            label="General"
            value={formatAmount(dayTotals.generalPence)}
            hint="Personal customers"
          />
          <RevenueTile
            icon={TrendingUp}
            label="Commercial"
            value={formatAmount(dayTotals.commercialPence)}
            hint="Business accounts"
          />
        </div>

        <div className="overflow-x-auto border-t border-navy/5">
          <table className="w-full min-w-[34rem] border-collapse text-left">
            <caption className="sr-only">
              Orders delivered on {formatDayLabel(selectedDay)}
            </caption>
            <thead>
              <tr className="bg-navy/[0.03] text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/45">
                <th scope="col" className="px-5 py-3">
                  Order ID
                </th>
                <th scope="col" className="px-5 py-3">
                  Customer
                </th>
                <th scope="col" className="px-5 py-3">
                  Type
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Items
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5">
              {dayOrders.map((order) => (
                <tr
                  key={order.id}
                  className="transition-colors hover:bg-navy/[0.02]"
                >
                  <th
                    scope="row"
                    className="whitespace-nowrap px-5 py-3 text-left font-mono text-sm font-semibold text-navy"
                  >
                    {order.reference}
                  </th>
                  <td className="px-5 py-3 text-sm font-medium text-navy">
                    {order.name}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
                        order.clientType === "commercial"
                          ? "bg-teal/10 text-teal-dark"
                          : "bg-navy/5 text-navy/60",
                      )}
                    >
                      {order.clientTypeLabel}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right text-sm text-navy/60">
                    {order.itemCount}
                  </td>
                  <td className="px-5 py-3 text-right text-sm font-semibold text-navy">
                    {order.total}
                  </td>
                </tr>
              ))}
            </tbody>
            {dayOrders.length > 0 ? (
              <tfoot>
                <tr className="border-t border-navy/10 bg-navy/[0.02]">
                  <th
                    scope="row"
                    colSpan={4}
                    className="px-5 py-3 text-left text-sm font-bold text-navy"
                  >
                    Total for {formatDayLabel(selectedDay)}
                  </th>
                  <td className="px-5 py-3 text-right text-sm font-extrabold text-navy">
                    {formatAmount(dayTotals.totalPence)}
                  </td>
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>

        {dayOrders.length === 0 ? (
          <div className="flex flex-col items-center gap-2 border-t border-navy/5 px-5 py-10 text-center">
            <ClipboardList className="h-6 w-6 text-navy/25" aria-hidden="true" />
            <p className="text-sm font-semibold text-navy">
              No revenue on this date
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-navy/50">
              Deliveries appear here as soon as an order in Admin → Orders is
              moved to <span className="font-medium text-navy">Order Dispatched</span>.
            </p>
          </div>
        ) : null}
      </section>
    </div>
  );
}

/** One of the three money boxes under the calendar. */
function RevenueTile({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-navy/5 bg-navy/[0.02] px-4 py-3">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </p>
      <p className="mt-1.5 text-xl font-extrabold leading-none tracking-tight text-navy">
        {value}
      </p>
      <p className="mt-1 text-[11px] text-navy/45">{hint}</p>
    </div>
  );
}
