"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus, RotateCcw, Save, Tag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatPrice } from "@/lib/data";
import type { OrderItem } from "@/lib/order-items";

/** One editable row. `price` stays a string so half-typed values survive. */
interface DraftRow {
  /** Stable key: the name can be edited, so the array index cannot be it. */
  id: number;
  name: string;
  price: string;
}

type SaveStatus =
  | { state: "idle" }
  | { state: "saving" }
  | { state: "saved" }
  | { state: "error"; message: string };

/** Turn the saved catalogue into editable rows, starting at `startId`. */
function toDrafts(items: readonly OrderItem[], startId: number): DraftRow[] {
  return items.map((item, index) => ({
    id: startId + index,
    name: item.name,
    price: (item.pricePence / 100).toFixed(2),
  }));
}

/** "5.00" → 500. Unparseable values read as 0 so the row is never NaN. */
function penceOf(price: string): number {
  const value = Number(price);
  return Number.isFinite(value) ? Math.round(value * 100) : 0;
}

/**
 * Admin → Settings card that edits the order catalogue.
 *
 * The list is stored as one JSON row in `site_settings` (key `order_items`)
 * through `/api/admin/order-items`, which expires the `order-items` cache tag,
 * so the `/order` page and the server-side pricing pick the new prices up
 * immediately. `priceOrder()` still re-prices every submitted order, so this
 * screen only decides what the shop charges — never what the browser claims.
 */
export function OrderItemsCard({ items }: { items: OrderItem[] }) {
  const router = useRouter();
  const [rows, setRows] = useState<DraftRow[]>(() => toDrafts(items, 0));
  const [nextId, setNextId] = useState(items.length);
  const [status, setStatus] = useState<SaveStatus>({ state: "idle" });

  const catalogueTotal = rows.reduce((sum, row) => sum + penceOf(row.price), 0);

  function updateRow(id: number, patch: Partial<DraftRow>) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
    setStatus({ state: "idle" });
  }

  function addRow() {
    setRows((current) => [...current, { id: nextId, name: "", price: "5.00" }]);
    setNextId(nextId + 1);
    setStatus({ state: "idle" });
  }

  function removeRow(id: number) {
    setRows((current) => current.filter((row) => row.id !== id));
    setStatus({ state: "idle" });
  }

  function resetRows() {
    setRows(toDrafts(items, nextId));
    setNextId(nextId + items.length);
    setStatus({ state: "idle" });
  }

  async function save() {
    const payload = rows.map((row) => ({
      name: row.name.trim(),
      pricePence: penceOf(row.price),
    }));

    if (payload.length === 0) {
      setStatus({ state: "error", message: "Add at least one item." });
      return;
    }

    if (payload.some((item) => item.name.length === 0)) {
      setStatus({
        state: "error",
        message:
          "Every row needs an item name — fill in the blank rows or remove them.",
      });
      return;
    }

    setStatus({ state: "saving" });

    try {
      const response = await fetch("/api/admin/order-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: payload }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => ({}))) as {
          error?: string;
        };

        setStatus({
          state: "error",
          message:
            result.error ??
            "Could not save the order items — nothing has changed. Please try again.",
        });
        return;
      }

      setStatus({ state: "saved" });
      router.refresh();
    } catch {
      setStatus({
        state: "error",
        message:
          "Could not reach the server — nothing was saved. Check your connection and try again.",
      });
    }
  }

  return (
    <section className="mb-4 rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal">
            <Tag className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-navy">
              Order items
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-navy/60">
              The tick-list and prices on the{" "}
              <Link
                href="/order"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-teal transition-colors hover:text-teal-dark"
              >
                /order
              </Link>{" "}
              page. Every submitted order is re-priced from this list on the
              server, so the total a customer sees can never be altered in the
              browser.
            </p>
          </div>
        </div>

        <p className="text-xs text-navy/45">
          {rows.length} item{rows.length === 1 ? "" : "s"} ·{" "}
          {formatPrice(catalogueTotal)} if one of each
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
        <span className="flex-1">Item</span>
        <span className="w-28">Price (£)</span>
        <span className="w-10" aria-hidden="true" />
      </div>

      <div className="mt-1 space-y-2">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="flex items-center gap-2 rounded-xl bg-navy/[0.02] px-3 py-2"
          >
            <div className="min-w-0 flex-1">
              <Input
                value={row.name}
                onChange={(event) =>
                  updateRow(row.id, { name: event.target.value })
                }
                placeholder="Item name"
                aria-label={`Item ${index + 1} name`}
                maxLength={60}
                className="h-10"
              />
            </div>

            <div className="w-28 shrink-0">
              <Input
                value={row.price}
                onChange={(event) =>
                  updateRow(row.id, { price: event.target.value })
                }
                inputMode="decimal"
                aria-label={`${row.name || `Item ${index + 1}`} price in pounds`}
                className="h-10"
              />
            </div>

            <button
              type="button"
              onClick={() => removeRow(row.id)}
              aria-label={`Remove ${row.name || `item ${index + 1}`}`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-navy/40 transition-colors hover:bg-red-50 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
          The list is empty — add at least one item before saving.
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-navy/5 pt-4">
        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 px-3 py-1.5 text-xs font-semibold text-navy/70 transition-colors hover:border-teal/40 hover:bg-teal/5 hover:text-teal-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add item
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetRows}
            className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 px-3 py-1.5 text-xs font-semibold text-navy/70 transition-colors hover:border-navy/20 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Undo changes
          </button>

          <Button
            size="sm"
            onClick={() => void save()}
            disabled={status.state === "saving"}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {status.state === "saving" ? "Saving…" : "Save items"}
          </Button>
        </div>
      </div>

      {status.state === "saved" ? (
        <p
          role="status"
          className="mt-3 flex items-start gap-2 rounded-xl border border-sage/30 bg-sage/10 px-3 py-2 text-xs font-medium text-sage-dark"
        >
          <CheckCircle2
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
          />
          Saved — the /order page and every new order now use these prices.
        </p>
      ) : null}

      {status.state === "error" ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600"
        >
          {status.message}
        </p>
      ) : null}
    </section>
  );
}
