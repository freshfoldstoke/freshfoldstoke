"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { commercialSchema, type CommercialFormValues } from "@/lib/validation";

const businessTypes = [
  "Airbnb / holiday let",
  "Hotel / guest house",
  "Restaurant / café",
  "Salon / spa",
  "Gym / fitness studio",
  "Office / clinic",
  "Other",
];

const weeklyVolumes = [
  "Up to 20 kg",
  "20 – 50 kg",
  "50 – 100 kg",
  "100 kg +",
  "Not sure yet",
];

const collectionOptions = [
  "Collection & delivery",
  "Collection only",
  "Delivery only",
  "Drop-off at shop",
];

type SubmitStatus =
  | { state: "idle" }
  | { state: "success" }
  | { state: "error"; message: string };

const defaultValues: CommercialFormValues = {
  type: "commercial",
  fullName: "",
  businessName: "",
  telephone: "",
  email: "",
  postcode: "",
  businessType: "",
  weeklyVolume: "",
  collectionRequirements: "",
  additionalInformation: "",
};

/**
 * Commercial quote request form.
 * Validated with zod, posted to `/api/send-enquiry` (Resend).
 */
export function CommercialForm() {
  const [status, setStatus] = useState<SubmitStatus>({ state: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CommercialFormValues>({
    resolver: zodResolver(commercialSchema),
    defaultValues,
  });

  async function onSubmit(values: CommercialFormValues) {
    setStatus({ state: "idle" });

    try {
      const response = await fetch("/api/send-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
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

      setStatus({ state: "success" });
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          id="commercial-full-name"
          label="Full name"
          type="text"
          placeholder="Your full name"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <Input
          id="commercial-business-name"
          label="Business name"
          type="text"
          placeholder="Business name"
          autoComplete="organization"
          error={errors.businessName?.message}
          {...register("businessName")}
        />
        <Input
          id="commercial-telephone"
          label="Telephone"
          type="tel"
          placeholder="07xxx xxxxxx"
          autoComplete="tel"
          error={errors.telephone?.message}
          {...register("telephone")}
        />
        <Input
          id="commercial-email"
          label="Email"
          type="email"
          placeholder="you@business.co.uk"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          id="commercial-postcode"
          label="Business postcode"
          type="text"
          placeholder="ST1 1AA"
          autoComplete="postal-code"
          error={errors.postcode?.message}
          {...register("postcode")}
        />
        <Select
          id="commercial-business-type"
          label="Type of business"
          error={errors.businessType?.message}
          {...register("businessType")}
        >
          <option value="">Select a type</option>
          {businessTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </Select>
        <Select
          id="commercial-weekly-volume"
          label="Estimated weekly laundry volume"
          error={errors.weeklyVolume?.message}
          {...register("weeklyVolume")}
        >
          <option value="">Select a volume</option>
          {weeklyVolumes.map((volume) => (
            <option key={volume} value={volume}>
              {volume}
            </option>
          ))}
        </Select>
        <Select
          id="commercial-collection"
          label="Collection / delivery requirements"
          error={errors.collectionRequirements?.message}
          {...register("collectionRequirements")}
        >
          <option value="">Select an option</option>
          {collectionOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
      </div>

      <Textarea
        id="commercial-additional"
        label="Additional information"
        placeholder="Anything else we should know about your business?"
        rows={5}
        error={errors.additionalInformation?.message}
        {...register("additionalInformation")}
      />

      {status.state === "success" ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-sage/30 bg-sage/10 px-4 py-3 text-sm text-sage-dark"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Quote request sent successfully! We&apos;ll be in touch shortly.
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

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {isSubmitting ? "Sending…" : "Request a Quote"}
        </Button>
        <p className="text-xs text-navy/50">
          We&apos;ll only use these details to respond to your enquiry.
        </p>
      </div>
    </form>
  );
}
