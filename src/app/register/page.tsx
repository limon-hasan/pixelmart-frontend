"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/providers/AppProviders";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  const { refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || !email.trim() || !password) {
      const msg = "Please fill in all required fields.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    if (!hasMinLen || !hasUpper || !hasLower) {
      const msg =
        "Password must be at least 6 characters and include both an uppercase and a lowercase letter.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    if (photoUrl.trim() && !/^https?:\/\/.+/i.test(photoUrl.trim())) {
      const msg =
        "Profile photo must be a valid image URL starting with http:// or https://.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: photoUrl.trim() || undefined,
      });

      if (error) {
        const msg = error.message || "Registration failed. Please try again.";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      const resolvedUser = await refreshUser();
      toast.success("Account created! Welcome to PixelMart.");

      if (redirectTo && redirectTo.startsWith("/")) {
        router.push(redirectTo);
      } else if (resolvedUser?.role === "admin") {
        router.push("/dashboard/admin");
      } else if (resolvedUser?.role === "seller") {
        router.push("/dashboard/seller");
      } else {
        router.push("/dashboard/buyer");
      }
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not complete registration.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-editorial-grid flex min-h-[82vh] items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-md rounded-sm border border-ink bg-surface p-7 shadow-ink sm:p-8">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-vermilion">
          Create Account · Buyer Role
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
          Join PixelMart
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Discover, purchase, and securely download curated digital assets.
        </p>

        {errorMsg && (
          <div className="mt-4 rounded-xs border border-vermilion bg-vermilion/10 px-3.5 py-2.5 text-xs font-medium text-vermilion-dark">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Rahman"
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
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
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Profile Photo URL
            </label>
            <input
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://i.ibb.co/... or Unsplash image link"
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Password *
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 chars, upper & lowercase"
                className="w-full rounded-xs border border-rule bg-paper py-2.5 pl-3 pr-10 text-sm text-ink focus:border-ink focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {[
                { ok: hasMinLen, label: "6+ chars" },
                { ok: hasUpper, label: "1 uppercase" },
                { ok: hasLower, label: "1 lowercase" },
              ].map((rule) => (
                <span
                  key={rule.label}
                  className={`inline-flex items-center gap-1 rounded-xs border px-2 py-0.5 font-mono text-[10px] ${
                    rule.ok
                      ? "border-ink bg-acid text-ink"
                      : "border-rule bg-paper text-ink-muted"
                  }`}
                >
                  <Check className="h-2.5 w-2.5" />
                  {rule.label}
                </span>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xs border border-ink bg-ink px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-vermilion disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-5 flex items-center gap-2 rounded-xs border border-rule bg-paper px-3 py-2 text-[11px] text-ink-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-ink" />
          <span>
            New accounts start as Buyer. Apply to sell anytime after login.
          </span>
        </div>

        <p className="mt-5 text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <Link
            href={
              redirectTo
                ? `/login?redirect=${encodeURIComponent(redirectTo)}`
                : "/login"
            }
            className="font-semibold text-ink underline decoration-vermilion underline-offset-4 hover:text-vermilion"
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh] bg-paper" />}>
      <RegisterForm />
    </Suspense>
  );
}
