"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Minus, Plus, Send, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatPrice } from "@/lib/data";
import {
  MAX_ITEM_QUANTITY,
  clampQuantity,
  getOrderItem,
  orderClientTypeLabels,
  orderClientTypes,
  rateFor,
  totalFor,
  type OrderClientType,
  type OrderItem,
} from "@/lib/order-items";
import { orderSchema, type OrderFormValues } from "@/lib/validation";
import { cn } from "@/lib/utils";

type SubmitStatus =
  | { state: "idle" }
  | { state: "success"; orderRef: string | null }
  | { state: "error"; message: string };

const defaultValues: OrderFormValues = {
  type: "order",
  name: "",
  phone: "",
  email: "",
  address: "",
  locationUrl: "",
  clientType: "general",
  items: [],
};

/**
 * Public order form (`/order`).
 *
 * The visitor picks a client type, ticks the items they need and sets how many
 * of each. General and Commercial customers see different rates, so switching
 * the client type re-prices every row and the running total instantly.
 *
 * The order is posted to `/api/send-enquiry` with `type: "order"`; the route
 * re-prices the selection from the catalogue stored in `site_settings`
 * (Admin → Settings → "Order Items & Pricing"), stores it in `enquiries` and
 * emails the shop — the total in the email is always the server's number, never
 * the browser's.
 */
export function OrderForm({ items }: { items: readonly OrderItem[] }) {
  const [status, setStatus] = useState<SubmitStatus>({ state: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    control,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues,
  });

  // `useWatch` (not the returned `watch()`) so the React Compiler can memoise
  // this component — see the react-hooks/incompatible-library lint rule.
  const selectedItems = useWatch({ control, name: "items" }) ?? [];
  const clientType: OrderClientType =
    useWatch({ control, name: "clientType" }) === "commercial"
      ? "commercial"
      : "general";

  const total = totalFor(selectedItems, items, clientType);
  const itemsError = (errors.items as { message?: string } | undefined)?.message;

  /** Ticked items resolved to the live rate, for the summary under the total. */
  const summary = selectedItems.flatMap((line) => {
    const item = getOrderItem(line.name, items);
    if (!item) return [];

    const quantity = clampQuantity(line.quantity);

    return [
      {
        name: item.name,
        quantity,
        lineTotal: rateFor(item, clientType) * quantity,
      },
    ];
  });
  const units = summary.reduce((sum, line) => sum + line.quantity, 0);

  /** Write a quantity for one item — adding the line if it is not ticked yet. */
  function setQuantity(name: string, next: number) {
    const quantity = clampQuantity(next);
    const lines = getValues("items") ?? [];

    setValue(
      "items",
      lines.some((line) => line.name === name)
        ? lines.map((line) =>
            line.name === name ? { ...line, quantity } : line,
          )
        : [...lines, { name, quantity }],
      { shouldValidate: true, shouldDirty: true },
    );
  }

  /** Tick / untick an item — a newly ticked item always starts at quantity 1. */
  function toggleItem(name: string, checked: boolean) {
    const lines = getValues("items") ?? [];

    if (checked) {
      if (lines.some((line) => line.name === name)) return;
      setValue("items", [...lines, { name, quantity: 1 }], {
        shouldValidate: true,
        shouldDirty: true,
      });
      return;
    }

    setValue(
      "items",
      lines.filter((line) => line.name !== name),
      { shouldValidate: true, shouldDirty: true },
    );
  }

  async function onSubmit(values: OrderFormValues) {
    setStatus({ state: "idle" });

    try {
      const response = await fetch("/api/send-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
        orderRef?: string | null;
      };

      if (!response.ok) {
        setStatus({
          state: "error",
          message:
            result.error ??
            "Something went wrong. Please try again in a moment.",
        });
        return;
      }

      setStatus({ state: "success", orderRef: result.orderRef ?? null });
      reset(defaultValues);
    } catch {
      setStatus({
        state: "error",
        message:
          "Something went wrong. Please check your connection and try again.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      {/* ---- Customer details ------------------------------------------------ */}
      <fieldset className="space-y-5">
        <legend className="mb-3 flex items-center gap-2 text-base font-bold text-navy">
          <ShoppingBag className="h-4 w-4 text-teal" aria-hidden="true" />
          Your details
        </legend>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id="order-name"
            label="Name"
            type="text"
            placeholder="Your full name"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            id="order-phone"
            label="Phone"
            type="tel"
            placeholder="07xxx xxxxxx"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>

        <Input
          id="order-email"
          label="Email (optional)"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          id="order-address"
          label="Collection address"
          type="text"
          placeholder="House number, street, postcode"
          autoComplete="street-address"
          error={errors.address?.message}
          {...register("address")}
        />

        <div>
          <Input
            id="order-location"
            label="Google Maps location link (optional)"
            type="url"
            placeholder="https://maps.app.goo.gl/..."
            error={errors.locationUrl?.message}
            {...register("locationUrl")}
          />
          <p className="mt-1.5 text-xs text-navy/50">
            On Google Maps: open your address → Share → Copy link, then paste it
            here so our driver finds you first time.
          </p>
        </div>

        <Select
          id="order-client-type"
          label="Client type"
          error={errors.clientType?.message}
          {...register("clientType")}
        >
          {orderClientTypes.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </fieldset>

      {/* ---- Item list ------------------------------------------------------ */}
      <fieldset>
        <legend className="mb-1 text-base font-bold text-navy">
          What would you like cleaned?
        </legend>
        <p className="mb-3 text-xs text-navy/50">
          Showing {orderClientTypeLabels[clientType].toLowerCase()} rates — tick an
          item, then choose how many.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const inputId = `order-item-${item.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")}`;
            const selected = selectedItems.find(
              (line) => line.name === item.name,
            );
            const isChecked = Boolean(selected);
            const quantity = selected ? clampQuantity(selected.quantity) : 1;
            const rate = rateFor(item, clientType);

            return (
              <div
                key={item.name}
                className={cn(
                  "rounded-xl border px-4 py-3 transition-colors",
                  isChecked
                    ? "border-teal bg-teal/5"
                    : "border-navy/15 bg-white hover:border-teal/40",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <label
                    htmlFor={inputId}
                    className="flex min-w-0 flex-1 cursor-pointer items-start gap-3"
                  >
                    <input
                      id={inputId}
                      type="checkbox"
                      checked={isChecked}
                      onChange={(event) =>
                        toggleItem(item.name, event.target.checked)
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-navy/30 text-teal focus:ring-teal"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-navy">
                        {item.name}
                      </span>
                      <span className="block text-xs text-navy/50">
                        {formatPrice(rate)} each
                      </span>
                    </span>
                  </label>

                  <span
                    className={cn(
                      "shrink-0 text-sm font-semibold",
                      isChecked ? "text-navy" : "text-navy/40",
                    )}
                  >
                    {formatPrice(rate * quantity)}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 border-t border-navy/5 pt-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
                    Qty
                  </span>

                  <div className="flex items-center overflow-hidden rounded-lg border border-navy/15 bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity(item.name, quantity - 1)}
                      disabled={quantity <= 1}
                      aria-label={`Reduce ${item.name} quantity`}
                      className="px-2 py-1.5 text-navy/60 transition-colors hover:bg-navy/5 hover:text-navy disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={MAX_ITEM_QUANTITY}
                      value={quantity}
                      onFocus={(event) => event.currentTarget.select()}
                      onChange={(event) =>
                        setQuantity(item.name, Number(event.target.value))
                      }
                      aria-label={`${item.name} quantity`}
                      className="w-11 border-x border-navy/10 bg-transparent py-1.5 text-center text-sm font-semibold text-navy focus:outline-none focus:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        // "+" on a row that is not ticked yet adds it with one.
                        setQuantity(item.name, isChecked ? quantity + 1 : 1)
                      }
                      disabled={quantity >= MAX_ITEM_QUANTITY}
                      aria-label={`Add another ${item.name}`}
                      className="px-2 py-1.5 text-navy/60 transition-colors hover:bg-navy/5 hover:text-navy disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {itemsError ? (
          <p className="mt-2 text-sm text-red-500">{itemsError}</p>
        ) : null}

        {/* Running total — updates as quantities change */}
        <div className="mt-4 rounded-2xl border border-navy/10 bg-navy/[0.03] px-5 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">
                Running total
              </p>
              <p className="text-sm text-navy/60">
                {units === 0
                  ? "No items selected yet"
                  : `${units} item${units === 1 ? "" : "s"} across ${
                      summary.length
                    } line${summary.length === 1 ? "" : "s"}`}
              </p>
            </div>
            <p className="text-2xl font-extrabold tracking-tight text-navy">
              {formatPrice(total)}
            </p>
          </div>

          {summary.length > 0 ? (
            <ul className="mt-3 space-y-1.5 border-t border-navy/10 pt-3">
              {summary.map((line) => (
                <li
                  key={line.name}
                  className="flex items-center justify-between gap-3 text-sm text-navy/60"
                >
                  <span>
                    <span className="font-semibold text-navy">
                      {line.quantity} ×
                    </span>{" "}
                    {line.name}
                  </span>
                  <span className="font-medium text-navy">
                    {formatPrice(line.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </fieldset>

      {status.state === "success" ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-sage/30 bg-sage/10 px-4 py-3 text-sm text-sage-dark"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Order received{status.orderRef ? " — your reference is " : ". "}
            {status.orderRef ? (
              <strong className="font-bold">{status.orderRef}</strong>
            ) : null}
            {status.orderRef ? ". " : ""}
            We&apos;ll confirm your collection on WhatsApp shortly.
          </span>
        </p>
      ) : null}

      {status.state === "error" ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          {status.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {isSubmitting ? "Sending…" : "Place Order"}
        </Button>
        <p className="text-xs text-navy/50">
          No online payment — we confirm every order and price before we start.
        </p>
      </div>
    </form>
  );
}
