"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/providers/AppProviders";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      const msg = "Please enter your email and password.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        const msg = error.message || "Invalid email or password.";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      const resolvedUser = await refreshUser();
      toast.success(
        `Welcome back${resolvedUser?.name ? `, ${resolvedUser.name}` : ""}!`,
      );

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
        err instanceof Error
          ? err.message
          : "Sign in failed. Please try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const callbackURL =
        redirectTo && redirectTo.startsWith("/")
          ? `${window.location.origin}${redirectTo}`
          : `${window.location.origin}/dashboard/buyer`;

      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      if (res?.error) {
        toast.error(
          res.error.message ||
            "Google sign-in is not configured on the server.",
        );
      }
    } catch {
      toast.error("Google sign-in could not be initiated right now.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="bg-editorial-grid flex min-h-[80vh] items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-md rounded-sm border border-ink bg-surface p-7 shadow-ink sm:p-8">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-vermilion">
          Account Access
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
          Sign in to PixelMart
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Access your purchases, downloads, or creator studio.
        </p>

        {errorMsg && (
          <div className="mt-4 rounded-xs border border-vermilion bg-vermilion/10 px-3.5 py-2.5 text-xs font-medium text-vermilion-dark">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Email Address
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
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xs border border-ink bg-ink px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-vermilion disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                Login
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-rule" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            or
          </span>
          <div className="h-px flex-1 bg-rule" />
        </div>

        <button
          type="button"
          onClick={() => void handleGoogleLogin()}
          disabled={googleLoading}
          className="flex w-full items-center justify-center gap-2.5 rounded-xs border border-rule bg-paper px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-sand disabled:opacity-60"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
            />
          </svg>
          {googleLoading ? "Connecting Google..." : "Continue with Google"}
        </button>

        <p className="mt-6 text-center text-sm text-ink-muted">
          New to PixelMart?{" "}
          <Link
            href={
              redirectTo
                ? `/register?redirect=${encodeURIComponent(redirectTo)}`
                : "/register"
            }
            className="font-semibold text-ink underline decoration-vermilion underline-offset-4 hover:text-vermilion"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh] bg-paper" />}>
      <LoginForm />
    </Suspense>
  );
}
