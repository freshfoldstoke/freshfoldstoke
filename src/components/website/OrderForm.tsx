"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatPrice } from "@/lib/data";
import { getOrderItem, orderClientTypes, orderItems } from "@/lib/order-items";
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

/** Live total for the ticked items — the API re-prices everything server-side. */
function totalFor(names: string[] | undefined): number {
  return (names ?? []).reduce(
    (sum, name) => sum + (getOrderItem(name)?.pricePence ?? 0),
    0,
  );
}

/**
 * Public order form (`/order`).
 *
 * The visitor ticks the items they need, watches the running total update, and
 * submits the order to `/api/send-enquiry` with `type: "order"`. The route
 * re-prices the selection from `src/lib/order-items.ts`, stores it in
 * `enquiries` and emails the shop, so the total in the email is always the
 * server's number, never the browser's.
 */
export function OrderForm() {
  const [status, setStatus] = useState<SubmitStatus>({ state: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues,
  });

  // `useWatch` (not the returned `watch()`) so the React Compiler can memoise
  // this component — see the react-hooks/incompatible-library lint rule.
  const selectedItems = useWatch({ control, name: "items" }) ?? [];
  const total = totalFor(selectedItems);
  const itemsError = (errors.items as { message?: string } | undefined)?.message;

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
        <legend className="mb-3 text-base font-bold text-navy">
          What would you like cleaned?
        </legend>

        <div className="grid gap-3 sm:grid-cols-2">
          {orderItems.map((item) => {
            const inputId = `order-item-${item.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")}`;
            const isChecked = selectedItems.includes(item.name);

            return (
              <label
                key={item.name}
                htmlFor={inputId}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors",
                  isChecked
                    ? "border-teal bg-teal/5"
                    : "border-navy/15 bg-white hover:border-teal/40",
                )}
              >
                <span className="flex items-center gap-3">
                  <input
                    id={inputId}
                    type="checkbox"
                    value={item.name}
                    className="h-4 w-4 rounded border-navy/30 text-teal focus:ring-teal"
                    {...register("items")}
                  />
                  <span className="text-sm font-medium text-navy">
                    {item.name}
                  </span>
                </span>
                <span className="text-sm font-semibold text-navy/70">
                  {formatPrice(item.pricePence)}
                </span>
              </label>
            );
          })}
        </div>

        {itemsError ? (
          <p className="mt-2 text-sm text-red-500">{itemsError}</p>
        ) : null}

        {/* Running total — updates as boxes are ticked */}
        <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-navy/10 bg-navy/[0.03] px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">
              Running total
            </p>
            <p className="text-sm text-navy/60">
              {selectedItems.length} item
              {selectedItems.length === 1 ? "" : "s"} selected
            </p>
          </div>
          <p className="text-2xl font-extrabold tracking-tight text-navy">
            {formatPrice(total)}
          </p>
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
