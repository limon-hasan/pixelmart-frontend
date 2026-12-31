"use client";

import { useState, type FormEvent } from "react";
import { Mail, MapPin, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));
    setSubmitting(false);
    toast.success(
      "Message received! Our support team will reply within 24 hours.",
    );
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="bg-paper text-ink">
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-vermilion">
          Contact Support
        </p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
          Get in touch with PixelMart
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
          Questions about licensing, seller verification, or an order? Send us a
          note and we will help you sort it out.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            {[
              {
                icon: Mail,
                label: "Support Email",
                value: "support@pixelmart.dev",
              },
              {
                icon: MessageSquare,
                label: "Creator Desk",
                value: "creators@pixelmart.dev",
              },
              {
                icon: MapPin,
                label: "Headquarters",
                value: "Dhaka, Bangladesh (UTC+6)",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-start gap-3.5 rounded-sm border border-rule bg-surface p-5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xs border border-ink bg-paper text-vermilion">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">
                      {item.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-sm border border-ink bg-surface p-6 shadow-ink-sm lg:col-span-7"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Rahman"
                  className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Order inquiry, seller application, licensing..."
                className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Message *
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-vermilion disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
