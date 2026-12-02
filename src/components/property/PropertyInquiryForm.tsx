"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { inquirySchema } from "@/lib/validations/inquiry.schema";
import { submitInquiry } from "@/server/actions/inquiries";
import type { PropertyPurpose } from "@/types/property";
import { toast } from "sonner";
import { motion } from "motion/react";

type Field = "name" | "phone" | "message";

export function PropertyInquiryForm({ propertyId, purpose }: { propertyId: string; purpose: PropertyPurpose }) {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const clearFeedback = () => {
      setErrors({});
    };

    clearFeedback();
    window.addEventListener("pageshow", clearFeedback);
    return () => window.removeEventListener("pageshow", clearFeedback);
  }, [propertyId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: "",
      subject: purpose === "RENT" ? "rent" : "buy",
      message: String(data.get("message") ?? ""),
      propertyId,
    };
    const parsed = inquirySchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as Field;
        if (!next[field]) next[field] = issue.message;
      }
      setErrors(next);
      toast.error("Please check the highlighted inquiry fields.");
      return;
    }

    setErrors({});
    setLoading(true);
    const toastId = toast.loading("Sending your inquiry…");
    data.set("email", "");
    data.set("subject", values.subject);
    data.set("propertyId", propertyId);
    try {
      const result = await submitInquiry(data);
      if (result.ok) {
        toast.success("Your inquiry has been sent successfully.", { id: toastId });
        form.reset();
        const message = form.elements.namedItem("message");
        if (message instanceof HTMLTextAreaElement) message.value = "I'm interested in this property";
      } else {
        toast.error(result.error, { id: toastId });
      }
    } catch {
      toast.error("Unable to send your inquiry. Please try again.", { id: toastId });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form id="property-inquiry" className="property-inquiry-form" onSubmit={handleSubmit} noValidate>
      <input type="hidden" name="email" value="" readOnly />
      <input type="hidden" name="subject" value={purpose === "RENT" ? "rent" : "buy"} readOnly />
      <input type="hidden" name="propertyId" value={propertyId} readOnly />
      <label>Name
        <input name="name" autoComplete="name" placeholder="Your full name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "property-name-error" : undefined} />
        {errors.name && <small id="property-name-error">{errors.name}</small>}
      </label>
      <label>Phone Number
        <input name="phone" type="tel" autoComplete="tel" placeholder="+20 1X XXX XXXX" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "property-phone-error" : undefined} />
        {errors.phone && <small id="property-phone-error">{errors.phone}</small>}
      </label>
      <label>Your Message
        <textarea name="message" rows={3} defaultValue="I'm interested in this property" aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "property-message-error" : undefined} />
        {errors.message && <small id="property-message-error">{errors.message}</small>}
      </label>
      <motion.button type="submit" disabled={loading} whileHover={{ y: loading ? 0 : -1 }} whileTap={{ scale: loading ? 1 : 0.98 }}>{loading ? <LoaderCircle className="property-spinner" size={18} /> : <Send size={18} />} {loading ? "Sending…" : "Send Inquiry"}</motion.button>
    </form>
  );
}

export function PropertyInquiryFormDesign({ propertyId, purpose }: { propertyId: string; purpose: PropertyPurpose }) {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const clearFeedback = () => {
      setErrors({});
    };

    clearFeedback();
    window.addEventListener("pageshow", clearFeedback);
    return () => window.removeEventListener("pageshow", clearFeedback);
  }, [propertyId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: "",
      subject: purpose === "RENT" ? "rent" : "buy",
      message: String(data.get("message") ?? ""),
      propertyId,
    };
    const parsed = inquirySchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as Field;
        if (!next[field]) next[field] = issue.message;
      }
      setErrors(next);
      toast.error("Please check the highlighted inquiry fields.");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Sending your inquiry…");
    data.set("email", "");
    data.set("subject", values.subject);
    data.set("propertyId", propertyId);
    try {
      const result = await submitInquiry(data);
      if (result.ok) {
        toast.success("Your inquiry has been sent successfully.", { id: toastId });
        form.reset();
        const message = form.elements.namedItem("message");
        if (message instanceof HTMLTextAreaElement) message.value = "\u0623\u0646\u0627 \u0645\u0647\u062a\u0645 \u0628\u0647\u0630\u0627 \u0627\u0644\u0639\u0642\u0627\u0631";
      } else {
        toast.error(result.error, { id: toastId });
      }
    } catch {
      toast.error("Unable to send your inquiry. Please try again.", { id: toastId });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form id="property-inquiry" className="property-inquiry-form" onSubmit={handleSubmit} noValidate>
      <input type="hidden" name="email" value="" readOnly />
      <input type="hidden" name="subject" value={purpose === "RENT" ? "rent" : "buy"} readOnly />
      <input type="hidden" name="propertyId" value={propertyId} readOnly />
      <label htmlFor="property-name">Name
        <input id="property-name" name="name" autoComplete="name" placeholder="Enter your full name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "property-name-error" : undefined} />
        {errors.name && <small id="property-name-error">{errors.name}</small>}
      </label>
      <label htmlFor="property-phone">Phone Number
        <input id="property-phone" name="phone" type="tel" autoComplete="tel" placeholder="+20 1X XXX XXXX" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "property-phone-error" : undefined} />
        {errors.phone && <small id="property-phone-error">{errors.phone}</small>}
      </label>
      <label htmlFor="property-message">Message
        <textarea id="property-message" name="message" rows={4} dir="rtl" defaultValue="\u0623\u0646\u0627 \u0645\u0647\u062a\u0645 \u0628\u0647\u0630\u0627 \u0627\u0644\u0639\u0642\u0627\u0631" aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "property-message-error" : undefined} />
        {errors.message && <small id="property-message-error">{errors.message}</small>}
      </label>
      <motion.button type="submit" disabled={loading} whileHover={{ y: loading ? 0 : -1 }} whileTap={{ scale: loading ? 1 : 0.98 }}>
        {loading ? <LoaderCircle className="property-spinner" size={18} /> : <Send size={18} />}
        {loading ? "Sending…" : "Send Inquiry"}
      </motion.button>
    </form>
  );
}
