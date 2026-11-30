"use client";

import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CircleCheck, LoaderCircle } from "lucide-react";
import { contactSchema, type ContactField, type ContactInput } from "@/lib/contact";
import { site } from "@/content/site";
import { buttonClass } from "@/lib/ui";
import { cn } from "@/lib/cn";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string; fallback?: boolean };

const empty: ContactInput = { name: "", email: "", subject: "", message: "", company: "" };

const fields: { name: ContactField; label: string; type?: string; autoComplete?: string; placeholder: string }[] = [
  { name: "name", label: "Name", autoComplete: "name", placeholder: "Your name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "you@company.com" },
  { name: "subject", label: "Subject", placeholder: "What's this about?" },
];

export function ContactForm() {
  const [values, setValues] = useState<ContactInput>(empty);
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const uid = useId();

  const validateField = (name: ContactField, value: string) => {
    const res = contactSchema.shape[name].safeParse(value);
    setErrors((e) => ({ ...e, [name]: res.success ? undefined : res.error.issues[0]?.message }));
  };

  const onChange = (name: keyof ContactInput, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (name !== "company" && errors[name]) validateField(name, value);
  };

  const mailtoHref = `mailto:${site.email}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(
    `${values.message}\n\n— ${values.name} (${values.email})`,
  )}`;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<ContactField, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as ContactField;
        next[key] ??= issue.message;
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }

    window.location.href = mailtoHref;
  }

  return (
    <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {status.kind === "sent" ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex min-h-[28rem] flex-col items-center justify-center text-center"
            role="status"
          >
            <span className="grid size-14 place-items-center rounded-full bg-ok/10 text-ok ring-1 ring-ok/30">
              <CircleCheck className="size-7" aria-hidden="true" />
            </span>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">Message sent</h3>
            <p className="mt-2 max-w-sm text-fg-muted">Thanks for reaching out — I&apos;ll reply to your email soon.</p>
            <button type="button" onClick={() => setStatus({ kind: "idle" })} className={buttonClass("secondary", "mt-8")}>
              Send another
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={onSubmit}
            noValidate
            aria-describedby={`${uid}-status`}
            className="space-y-5"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              {fields.map((f) => (
                <Field
                  key={f.name}
                  id={`${uid}-${f.name}`}
                  label={f.label}
                  error={errors[f.name]}
                  className={f.name === "subject" ? "sm:col-span-2" : undefined}
                >
                  <input
                    id={`${uid}-${f.name}`}
                    name={f.name}
                    type={f.type ?? "text"}
                    autoComplete={f.autoComplete}
                    placeholder={f.placeholder}
                    value={values[f.name]}
                    onChange={(e) => onChange(f.name, e.target.value)}
                    onBlur={(e) => e.target.value && validateField(f.name, e.target.value)}
                    aria-invalid={!!errors[f.name]}
                    aria-describedby={errors[f.name] ? `${uid}-${f.name}-error` : undefined}
                    required
                    className={inputClass(!!errors[f.name])}
                  />
                </Field>
              ))}
            </div>

            <Field id={`${uid}-message`} label="Message" error={errors.message}>
              <textarea
                id={`${uid}-message`}
                name="message"
                rows={6}
                placeholder="A few lines about the project, role or timeline…"
                value={values.message}
                onChange={(e) => onChange("message", e.target.value)}
                onBlur={(e) => e.target.value && validateField("message", e.target.value)}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? `${uid}-message-error` : undefined}
                required
                className={cn(inputClass(!!errors.message), "h-auto resize-y py-3 leading-relaxed")}
              />
            </Field>

            {/* Honeypot — hidden from people and assistive tech, catches naive bots */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor={`${uid}-company`}>Company</label>
              <input
                id={`${uid}-company`}
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={values.company}
                onChange={(e) => onChange("company", e.target.value)}
              />
            </div>

            <div className="flex flex-col-reverse gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <div id={`${uid}-status`} role="status" aria-live="polite" className="text-sm">
                {status.kind === "error" && (
                  <p className="text-red-300">
                    {status.message}
                    {status.fallback && (
                      <>
                        {" "}
                        <a href={mailtoHref} className="text-accent underline underline-offset-4">
                          Send it by email instead
                        </a>
                        .
                      </>
                    )}
                  </p>
                )}
                {status.kind === "idle" && <p className="text-fg-subtle">All fields are required.</p>}
              </div>
              <button type="submit" disabled={status.kind === "sending"} className={buttonClass("primary", "shrink-0")}>
                {status.kind === "sending" ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Sending…
                  </>
                ) : (
                  <>
                    Send message
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function inputClass(invalid: boolean) {
  return cn(
    "h-12 w-full rounded-xl border bg-ink-950/60 px-4 text-[15px] text-fg placeholder:text-fg-subtle/80 transition-[border-color,box-shadow,background-color] duration-200 outline-none",
    "focus:border-accent/60 focus:bg-ink-950 focus:shadow-[0_0_0_4px_rgb(124_199_199/0.14)] focus-visible:outline-none",
    invalid ? "border-red-400/60" : "border-white/10 hover:border-white/20",
  );
}

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-fg-muted">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
