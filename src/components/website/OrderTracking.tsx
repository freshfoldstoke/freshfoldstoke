"use client";

import { useState } from "react";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

/**
 * "Track Your Order" box.
 *
 * The UI is live so the client can see and sign off the flow; the lookup itself
 * is wired up in the next phase (the `order_ref` written by the order form is
 * already stored in `enquiries`, so the search has something to find). Until
 * then a submitted reference points the customer at WhatsApp, where a real
 * person answers.
 */
export function OrderTracking({ className }: { className?: string }) {
  const [reference, setReference] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = reference.trim();

    if (!trimmed) {
      setMessage(
        "Please enter the order reference we sent you — it looks like ORD-3F9C2A.",
      );
      return;
    }

    setMessage(
      `Thanks! Live tracking for ${trimmed.toUpperCase()} is being connected. Message us on WhatsApp with this reference and we'll give you an update straight away.`,
    );
  }

  return (
    <div className={className}>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
          <PackageSearch className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-navy">Track Your Order</h2>
          <p className="mt-1 text-sm text-navy/60">
            Enter the reference from your order confirmation to see where your
            laundry is.
          </p>
        </div>
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start"
      >
        <Input
          id="track-order-ref"
          label="Order reference"
          placeholder="ORD-3F9C2A"
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          className="uppercase placeholder:normal-case"
        />
        <Button type="submit" className="shrink-0 sm:mt-7">
          Track Order
        </Button>
      </form>

      {message ? (
        <p role="status" className="mt-3 text-sm text-navy/70">
          {message}
        </p>
      ) : null}
    </div>
  );
}
