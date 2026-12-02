"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  BusFront,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import toast from "react-hot-toast";

function getCallbackUrl() {
  const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
  return callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/dashboard";
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const isBusy = submitting || googleSubmitting;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    let accountCreated = false;
    const callbackUrl = getCallbackUrl();

    try {
      if (mode === "signup") {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim() || undefined, email, password })
        });
        const result = await response.json();
        if (!response.ok) {
          toast.error(result.error ?? "Could not create your account");
          return;
        }
        accountCreated = true;
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl
      });

      if (!result || result.error) {
        if (accountCreated) {
          toast.success("Account created successfully. Please sign in.");
          setMode("signin");
        } else {
          toast.error("Invalid email or password");
        }
        return;
      }

      toast.success(accountCreated ? "Account created successfully!" : "Welcome back!");
      router.push(result.url ?? callbackUrl);
      router.refresh();
    } catch {
      if (accountCreated) {
        toast.success("Account created successfully. Please sign in.");
        setMode("signin");
      } else {
        toast.error(mode === "signup" ? "Could not create your account" : "Could not sign in");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function signInWithGoogle() {
    setGoogleSubmitting(true);
    try {
      await signIn("google", { callbackUrl: getCallbackUrl() });
    } catch {
      toast.error("Google sign-in could not start");
    } finally {
      setGoogleSubmitting(false);
    }
  }

  const isSignup = mode === "signup";

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-base-200 px-4 py-6 sm:px-6 sm:py-10">
      <div className="pointer-events-none absolute -left-40 -top-40 h-112 w-md rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -right-36 h-128 w-lg rounded-full bg-secondary/10 blur-3xl" />

      <section className="relative w-full max-w-lg overflow-hidden rounded-4xl border border-base-300 bg-base-100 shadow-2xl">
        <div className="p-6 sm:p-10">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex items-center justify-between gap-4">
              <Link href="/" className="flex items-center gap-2 text-lg font-black">
                <span className="rounded-xl bg-primary p-2 text-primary-content"><BusFront size={19} /></span>
                Ticket<span className="text-primary">Flow</span>
              </Link>
              <Link href="/" className="text-sm font-semibold text-base-content/55 transition-colors hover:text-primary">
                Back to home
              </Link>
            </div>

            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-primary">
                {isSignup ? "Create your account" : "Passenger account"}
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                {isSignup ? "Start your next trip." : "Welcome back."}
              </h2>
              <p className="mt-3 leading-6 text-base-content/60">
                {isSignup
                  ? "Join TicketFlow and keep your journey details close."
                  : "Sign in to pick up where your journey left off."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-base-200 p-1.5">
              <button
                type="button"
                disabled={isBusy}
                aria-pressed={!isSignup}
                className={`btn rounded-xl border-0 ${!isSignup ? "bg-base-100 shadow-sm hover:bg-base-100" : "bg-transparent text-base-content/60 hover:bg-base-300/50"}`}
                onClick={() => setMode("signin")}
              >
                Sign in
              </button>
              <button
                type="button"
                disabled={isBusy}
                aria-pressed={isSignup}
                className={`btn rounded-xl border-0 ${isSignup ? "bg-base-100 shadow-sm hover:bg-base-100" : "bg-transparent text-base-content/60 hover:bg-base-300/50"}`}
                onClick={() => setMode("signup")}
              >
                Sign up
              </button>
            </div>

            <form onSubmit={submit} className="mt-7 space-y-5">
              {isSignup && (
                <label className="form-control gap-4">
                  <span className="label-text font-semibold">Full name</span>
                  <span className="relative block pt-2">
                    <UserRound size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40" />
                    <input
                      autoComplete="name"
                      className="input outline-none border-gray-400 h-11 w-full px-3"
                      disabled={isBusy}
                      maxLength={80}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      required
                      value={name}
                    />
                  </span>
                </label>
              )}
              <label className="form-control gap-4">
                <span className="label-text font-semibold">Email address</span>
                <span className="relative block pt-2">
                  <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40" />
                  <input
                    autoComplete="email"
                    className="input outline-none h-11 border-gray-400 w-full px-3"
                    disabled={isBusy}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    required
                    type="email"
                    value={email}
                  />
                </span>
              </label>
              <label className="form-control gap-4">
                <span className="label-text font-semibold">Password</span>
                <span className="relative block pt-2">
                  <LockKeyhole size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40" />
                  <input
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    className="input outline-none border-gray-400 h-11 w-full px-3"
                    disabled={isBusy}
                    minLength={isSignup ? 8 : undefined}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={isSignup ? "At least 8 characters" : "Enter your password"}
                    required
                    type={showPassword ? "text" : "password"}
                    value={password}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm btn-square absolute right-1 top-1/2 -translate-y-1/2"
                    disabled={isBusy}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
                {isSignup && <span className="label-text-alt text-base-content/50">Use at least 8 characters.</span>}
              </label>

              <button className="btn btn-primary mt-5 h-12 w-full gap-2 text-base" disabled={isBusy} type="submit" aria-busy={submitting}>
                {submitting
                  ? <><span className="loading loading-spinner loading-sm" />{isSignup ? "Creating account…" : "Signing in…"}</>
                  : <>{isSignup ? "Create account" : "Sign in"} <ArrowRight size={17} /></>}
              </button>
            </form>

            <div className="my-6 flex items-center gap-4 text-xs font-semibold uppercase tracking-widest text-base-content/40">
              <span className="h-px flex-1 bg-base-300" />
              or continue with
              <span className="h-px flex-1 bg-base-300" />
            </div>

            <button onClick={signInWithGoogle} className="btn btn-outline h-12 w-full gap-3 border-base-300" type="button" disabled={isBusy} aria-busy={googleSubmitting}>
              {googleSubmitting ? <span className="loading loading-spinner loading-sm" /> : <FcGoogle size={18} />}
              {googleSubmitting ? "Connecting to Google…" : "Continue with Google"}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
