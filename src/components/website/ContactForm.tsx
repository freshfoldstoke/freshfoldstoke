"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { contactSchema, type ContactFormValues } from "@/lib/validation";

type SubmitStatus =
  | { state: "idle" }
  | { state: "success" }
  | { state: "error"; message: string };

const defaultValues: ContactFormValues = {
  type: "contact",
  name: "",
  email: "",
  phone: "",
  message: "",
};

/**
 * Contact enquiry form.
 * Validated with zod, posted to `/api/send-enquiry` (Resend).
 */
export function ContactForm() {
  const [status, setStatus] = useState<SubmitStatus>({ state: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues,
  });

  async function onSubmit(values: ContactFormValues) {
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
          id="contact-name"
          label="Name"
          type="text"
          placeholder="Your full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          id="contact-email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
      </div>

      <Input
        id="contact-phone"
        label="Phone"
        type="tel"
        placeholder="07xxx xxxxxx"
        autoComplete="tel"
        error={errors.phone?.message}
        {...register("phone")}
      />

      <Textarea
        id="contact-message"
        label="Message"
        placeholder="How can we help?"
        rows={5}
        error={errors.message?.message}
        {...register("message")}
      />

      {status.state === "success" ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-sage/30 bg-sage/10 px-4 py-3 text-sm text-sage-dark"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Message sent successfully! We&apos;ll be in touch shortly.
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

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full sm:w-auto"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {isSubmitting ? "Sending…" : "Send Message"}
      </Button>
    </form>
  );
}
