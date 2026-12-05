"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  ClipboardList,
  Eye,
  Loader2,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { OrderStatusBadge } from "./EnquiryBadges";
import { toWhatsAppMessageHref, type AdminOrder } from "@/lib/data";
import type { OrderClientType } from "@/lib/order-items";
import {
  buildOrderStatusMessage,
  orderStatuses,
  orderStatusMeta,
  type OrderStatus,
} from "@/lib/order-status";
import { cn } from "@/lib/utils";

type OrderTab = OrderClientType;

const tabs: { value: OrderTab; label: string }[] = [
  { value: "general", label: "General" },
  { value: "commercial", label: "Commercial" },
];

/** `toAdminOrder()` writes "Not provided" when a customer gave no number. */
function digitsOf(phone: string): string {
  return phone.replace(/\D/g, "");
}

/**
 * Admin → Orders list with the General / Commercial tabs and an expandable
 * "View" panel. Rows arrive already formatted from `toAdminOrder()`.
 *
 * The detail panel holds the four status buttons: each one saves the new stage
 * through `/api/admin/order-status` and opens WhatsApp with the standard
 * message filled in, so the shop never types an update by hand.
 */
export function OrdersTable({ orders }: { orders: AdminOrder[] }) {
  const [tab, setTab] = useState<OrderTab>("general");
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = orders.filter((order) => order.clientType === tab);

  return (
    <div className="overflow-hidden rounded-2xl border border-navy/5 bg-white shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-navy/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter orders by customer type"
          className="flex flex-wrap items-center gap-2"
        >
          {tabs.map(({ value, label }) => {
            const isActive = tab === value;
            const count = orders.filter(
              (order) => order.clientType === value,
            ).length;

            return (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setTab(value);
                  setOpenId(null);
                }}
                aria-pressed={isActive}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white",
                  isActive
                    ? "bg-navy text-white"
                    : "bg-navy/5 text-navy/60 hover:bg-navy/10 hover:text-navy",
                )}
              >
                {label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px]",
                    isActive
                      ? "bg-white/15 text-white"
                      : "bg-white text-navy/55",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-navy/45">
          Showing {visible.length} of {orders.length} orders
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[58rem] border-collapse text-left">
          <caption className="sr-only">
            Orders placed through the website order form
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
                Phone
              </th>
              <th scope="col" className="px-5 py-3">
                Date
              </th>
              <th scope="col" className="px-5 py-3">
                Total
              </th>
              <th scope="col" className="px-5 py-3">
                Status
              </th>
              <th scope="col" className="px-5 py-3 text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/5">
            {visible.map((order) => {
              const isOpen = openId === order.id;
              const detailsId = `order-details-${order.id}`;
              const digits = digitsOf(order.phone);
              const hasPhone = digits.length >= 10;

              return (
                <Fragment key={order.id}>
                  <tr
                    className={cn(
                      "align-middle transition-colors",
                      isOpen ? "bg-teal/[0.04]" : "hover:bg-navy/[0.02]",
                    )}
                  >
                    <th
                      scope="row"
                      className="whitespace-nowrap px-5 py-4 text-left"
                    >
                      <span className="block font-mono text-sm font-semibold text-navy">
                        {order.reference}
                      </span>
                      <span className="block text-xs text-navy/45">
                        {order.totalQuantity} item
                        {order.totalQuantity === 1 ? "" : "s"}
                      </span>
                    </th>

                    <td className="px-5 py-4">
                      <span className="block text-sm font-semibold text-navy">
                        {order.name}
                      </span>
                      <span className="block text-xs text-navy/45">
                        {order.clientTypeLabel} customer
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-navy/70">
                      {hasPhone ? (
                        <a
                          href={`tel:${
                            digits.startsWith("0") ? digits : `+${digits}`
                          }`}
                          className="transition-colors hover:text-teal"
                        >
                          {order.phone}
                        </a>
                      ) : (
                        <span className="text-navy/40">{order.phone}</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-navy/60">
                      {order.date}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-navy">
                      {order.total}
                    </td>

                    <td className="px-5 py-4">
                      <OrderStatusBadge status={order.status} />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? null : order.id)}
                        aria-expanded={isOpen}
                        aria-controls={detailsId}
                        className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 px-3 py-1.5 text-xs font-semibold text-navy/70 transition-colors hover:border-teal/40 hover:bg-teal/5 hover:text-teal-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {isOpen ? "Hide" : "View"}
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 transition-transform",
                            isOpen && "rotate-180",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </td>
                  </tr>

                  {isOpen ? (
                    <tr id={detailsId} className="bg-navy/[0.02]">
                      <td colSpan={7} className="px-5 pb-5 pt-1">
                        <OrderDetail order={order} />
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
          <ClipboardList className="h-6 w-6 text-navy/30" aria-hidden="true" />
          <p className="text-sm font-semibold text-navy">
            No {tab} orders yet
          </p>
          <p className="text-xs text-navy/50">
            Orders placed through the online form appear here.
          </p>
        </div>
      ) : null}
    </div>
  );
}

/** Expanded row: what was ordered, where to collect, and the four updates. */
function OrderDetail({ order }: { order: AdminOrder }) {
  return (
    <div className="rounded-xl border border-navy/5 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
            Order · {order.reference}
          </p>
          <p className="mt-0.5 text-xs text-navy/50">
            Placed {order.date} · {order.clientTypeLabel} customer
          </p>
        </div>
        <p className="text-lg font-extrabold tracking-tight text-navy">
          {order.total}
        </p>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-teal/15 bg-teal/[0.04] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
            Items ({order.totalQuantity})
          </p>

          {order.items.length > 0 ? (
            <ul className="mt-2 space-y-2">
              {order.items.map((item) => (
                <li key={item.name} className="text-sm text-navy/70">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-navy">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="font-semibold text-navy">
                      {item.lineTotal}
                    </span>
                  </div>
                  <p className="text-xs text-navy/45">{item.price} each</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-navy/50">
              No item list was stored with this order.
            </p>
          )}
        </div>

        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs text-navy/45">Collection address</dt>
            <dd className="mt-0.5 font-medium text-navy">{order.address}</dd>
          </div>

          {order.locationUrl ? (
            <div>
              <dt className="text-xs text-navy/45">Location link</dt>
              <dd className="mt-0.5">
                <a
                  href={order.locationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-teal transition-colors hover:text-teal-dark"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Open in maps
                </a>
              </dd>
            </div>
          ) : null}

          <div>
            <dt className="text-xs text-navy/45">Email</dt>
            <dd className="mt-0.5 break-all font-medium text-navy">
              {order.email}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-navy/45">Phone</dt>
            <dd className="mt-0.5 font-medium text-navy">{order.phone}</dd>
          </div>
        </dl>
      </div>

      <OrderActions order={order} />
    </div>
  );
}

/**
 * The four stage buttons for one order.
 *
 * Saving and messaging happen in one tap: the link opens WhatsApp with the
 * message pre-filled, and `onClick` posts the new stage in the background so
 * the admin panel still records it if the WhatsApp tab is closed immediately.
 */
function OrderActions({ order }: { order: AdminOrder }) {
  const router = useRouter();
  const [pending, setPending] = useState<OrderStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasPhone = digitsOf(order.phone).length >= 10;
  const busy = pending !== null;

  async function save(status: OrderStatus) {
    setPending(status);
    setError(null);

    try {
      const response = await fetch("/api/admin/order-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: order.id, status }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => ({}))) as {
          error?: string;
        };

        setError(
          result.error ??
            "Could not save the new stage — the order was not updated.",
        );
        return;
      }

      router.refresh();
    } catch {
      setError(
        "Could not reach the server — the stage was not saved. Check your connection and try again.",
      );
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-navy/10 bg-navy/[0.02] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
            Update the customer
          </p>
          <p className="mt-1 text-xs leading-relaxed text-navy/50">
            {hasPhone
              ? "Each button saves the new stage and opens WhatsApp with the message ready to send."
              : "This order has no phone number, so the buttons only save the stage."}
          </p>
        </div>

        <p className="flex items-center gap-2 text-xs font-semibold text-navy/50">
          Now
          <OrderStatusBadge status={order.status} />
        </p>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {orderStatuses.map((status) => {
          const meta = orderStatusMeta[status];
          const isCurrent = order.status === status;
          const message = buildOrderStatusMessage({
            status,
            customerName: order.name,
            reference: order.reference,
            total: order.total,
          });

          const className = cn(
            "inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white",
            isCurrent
              ? "border-teal bg-teal text-white hover:bg-teal-dark"
              : "border-navy/10 bg-white text-navy/70 hover:border-[#25D366]/60 hover:bg-[#25D366]/5 hover:text-[#128C7E]",
            busy && "pointer-events-none opacity-60",
          );

          const icon =
            pending === status ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : isCurrent ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            );

          if (!hasPhone) {
            return (
              <button
                key={status}
                type="button"
                onClick={() => void save(status)}
                disabled={busy}
                className={className}
              >
                {icon}
                {meta.action}
              </button>
            );
          }

          return (
            <a
              key={status}
              href={toWhatsAppMessageHref(order.phone, message)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => {
                if (busy) {
                  event.preventDefault();
                  return;
                }

                void save(status);
              }}
              className={className}
            >
              {icon}
              {meta.action}
            </a>
          );
        })}
      </div>

      <p className="mt-2 text-xs leading-relaxed text-navy/45">
        {orderStatusMeta[order.status].description}
      </p>

      {error ? (
        <p
          role="alert"
          className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
