"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  BusFront,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import toast from "react-hot-toast";

function getCallbackUrl() {
  const callbackUrl = new URLSearchParams(window.location.search).get(
    "callbackUrl"
  );

  if (!callbackUrl || !callbackUrl.startsWith("/") || callbackUrl.startsWith("//")) {
    return "/dashboard";
  }

  const destination = new URL(callbackUrl, window.location.origin);
  if (
    destination.origin !== window.location.origin ||
    destination.pathname === "/login" ||
    destination.pathname === "/login/"
  ) {
    return "/dashboard";
  }

  return `${destination.pathname}${destination.search}${destination.hash}`;
}

function getPasswordStrength(password: string) {
  let score = 0;

  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  return score;
}

const inputClass =
  "h-12 w-full rounded-xl border border-base-300 bg-base-200/60 pl-11 pr-4 text-sm text-base-content outline-none transition-all duration-200 placeholder:text-base-content/35 hover:border-primary/40 focus:border-primary focus:bg-base-100 focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass =
  "mb-2 block text-sm font-semibold text-base-content/80";

type DemoRole = "Passenger" | "Seller" | "Operator" | "Admin";

const demoAccounts: {
  role: DemoRole;
  email: string;
  password: string;
}[] = [
    {
      role: "Passenger",
      email: "kyachingmarma413@gmail.com",
      password: "@Sachingprue123",
    },
    {
      role: "Seller",
      email: "kyachingpruemarma5@gmail.com",
      password: "@Kyachingprue123",
    },
    {
      role: "Operator",
      email: "kyachingpruemarma.info@gmail.com",
      password: "@Aongkyaching123",
    },
    {
      role: "Admin",
      email: "kyachingpruemarma.studio@gmail.com",
      password: "@Enuching123",
    },
  ];

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");

  const [email, setEmail] = useState(demoAccounts[0].email);
  const [password, setPassword] = useState(demoAccounts[0].password);

  const [selectedDemoRole, setSelectedDemoRole] =
    useState<DemoRole>("Passenger");

  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  const isSignup = mode === "signup";
  const isBusy = submitting || googleSubmitting;
  const passwordStrength = getPasswordStrength(password);

  const strengthLabel = [
    "Very weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
  ];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isBusy) return;

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();
    const callbackUrl = getCallbackUrl();

    if (isSignup && normalizedName.length < 2) {
      toast.error("Please enter your full name.");
      return;
    }

    if (isSignup && password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    setSubmitting(true);

    let accountCreated = false;

    try {
      if (isSignup) {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: normalizedName,
            email: normalizedEmail,
            password,
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          toast.error(result.error ?? "Could not create your account.");
          return;
        }

        accountCreated = true;
      }

      const result = await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
        redirectTo: callbackUrl,
      });

      if (!result || result.error) {
        if (accountCreated) {
          toast.success("Account created! Please sign in.");
          setMode("signin");
          setPassword("");
        } else {
          toast.error("Invalid email or password.");
        }

        return;
      }

      toast.success(
        accountCreated
          ? "Account created successfully!"
          : "Welcome back!"
      );

      window.location.replace(result.url ?? callbackUrl);
    } catch {
      if (accountCreated) {
        toast.success("Account created! Please sign in.");
        setMode("signin");
        setPassword("");
      } else {
        toast.error(
          isSignup
            ? "Could not create your account. Please try again."
            : "Could not sign in. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function signInWithGoogle() {
    if (isBusy) return;

    setGoogleSubmitting(true);

    try {
      await signIn("google", {
        redirectTo: getCallbackUrl(),
      });
    } catch {
      toast.error("Google sign-in could not start.");
      setGoogleSubmitting(false);
    }
  }

  function selectDemoAccount(role: DemoRole) {
    if (isBusy || isSignup) return;

    const account = demoAccounts.find((item) => item.role === role);

    if (!account) return;

    setSelectedDemoRole(role);
    setEmail(account.email);
    setPassword(account.password);
    setShowPassword(false);
  }

  function changeMode(nextMode: "signin" | "signup") {
    if (isBusy) return;

    setMode(nextMode);
    setShowPassword(false);
    setPassword("");
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-base-200 px-4 py-8 sm:px-6">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -right-36 h-120 w-120 rounded-full bg-info/10 blur-3xl" />

      <section className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-2xl shadow-base-content/5">
        {/* Top accent */}
        <div className="h-1 w-full bg-linear-to-r from-primary via-info to-primary" />

        <div className="p-6 sm:p-9">
          <div className="mx-auto w-full max-w-md">
            {/* Brand */}
            <div className="mb-8 flex items-center justify-between gap-4">
              <Link
                href="/"
                className="group flex items-center gap-2.5 text-lg font-black tracking-tight"
              >
                <span className="rounded-xl bg-linear-to-br from-primary to-info p-2.5 text-primary-content shadow-lg shadow-primary/20 transition-transform duration-300 group-hover:rotate-6">
                  <BusFront size={20} />
                </span>

                <span>
                  Ticket<span className="text-primary">Flow</span>
                </span>
              </Link>

              <Link
                href="/"
                className="text-xs font-semibold text-base-content/50 transition-colors hover:text-primary sm:text-sm"
              >
                Back to home
              </Link>
            </div>

            {/* Heading */}
            <div className="mb-7">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {isSignup ? "JOIN TICKETFLOW" : "PASSENGER ACCOUNT"}
              </div>

              <h1 className="text-3xl font-black tracking-tight text-base-content sm:text-4xl">
                {isSignup ? "Create your account." : "Welcome back."}
              </h1>

              <p className="mt-3 text-sm leading-6 text-base-content/55 sm:text-base">
                {isSignup
                  ? "Create your account and make your next journey easier."
                  : "Sign in to manage your bookings and continue your journey."}
              </p>
            </div>

            {/* Mode switch */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-base-200 p-1.5">
              <button
                type="button"
                disabled={isBusy}
                aria-pressed={!isSignup}
                onClick={() => changeMode("signin")}
                className={`h-11 rounded-xl text-sm font-bold transition-all duration-200 ${!isSignup
                  ? "bg-base-100 text-primary shadow-sm"
                  : "text-base-content/55 hover:bg-base-300/50 hover:text-base-content"
                  }`}
              >
                Sign in
              </button>

              <button
                type="button"
                disabled={isBusy}
                aria-pressed={isSignup}
                onClick={() => changeMode("signup")}
                className={`h-11 rounded-xl text-sm font-bold transition-all duration-200 ${isSignup
                  ? "bg-base-100 text-primary shadow-sm"
                  : "text-base-content/55 hover:bg-base-300/50 hover:text-base-content"
                  }`}
              >
                Create account
              </button>
            </div>


            {/* Demo account selector */}
            {!isSignup && (
              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-base-content">
                    Quick Demo Login
                  </p>

                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary">
                    DEMO ACCOUNTS
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {demoAccounts.map((account) => {
                    const isSelected = selectedDemoRole === account.role;

                    return (
                      <button
                        key={account.role}
                        type="button"
                        disabled={isBusy}
                        onClick={() => selectDemoAccount(account.role)}
                        aria-pressed={isSelected}
                        className={`group relative flex min-h-11 items-center justify-center rounded-xl border px-2 py-2.5 text-xs font-bold transition-all duration-200
                        ${isSelected
                            ? "border-primary bg-primary/10 text-primary shadow-sm ring-2 ring-primary/15"
                            : "border-base-300 bg-base-200/50 text-base-content/65 hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                          }
                           disabled:cursor-not-allowed disabled:opacity-50`}
                      >
                        {account.role}

                        {isSelected && (
                          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-content">
                            <Check size={10} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs leading-5 text-base-content/45">
                  Select a demo role to automatically fill in the login credentials.
                </p>
              </div>
            )}

            {/* Authentication form */}
            <form onSubmit={submit} className="mt-7 space-y-5">
              {/* Name */}
              {isSignup && (
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Full name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={18}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
                    />

                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      autoFocus
                      maxLength={80}
                      required
                      disabled={isBusy}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Enter your full name"
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div>
                <label htmlFor="email" className={labelClass}>
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={isBusy}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setSelectedDemoRole(
                        demoAccounts.some(
                          (account) => account.email === event.target.value
                        )
                          ? (demoAccounts.find(
                            (account) => account.email === event.target.value
                          )!.role)
                          : "Passenger"
                      );
                    }}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="password" className="text-sm font-semibold text-base-content/80">
                    Password
                  </label>

                  {!isSignup && (
                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-primary transition-colors hover:text-info"
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      isSignup ? "new-password" : "current-password"
                    }
                    minLength={isSignup ? 8 : undefined}
                    required
                    disabled={isBusy}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={
                      isSignup
                        ? "Create a strong password"
                        : "Enter your password"
                    }
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-base-content/45 transition-colors hover:bg-base-300/70 hover:text-primary disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {/* Password strength */}
                {isSignup && password.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-base-content/50">
                        Password strength
                      </span>

                      <span className="text-xs font-bold text-primary">
                        {passwordStrength === 0
                          ? "Very weak"
                          : strengthLabel[passwordStrength - 1]}
                      </span>
                    </div>

                    <div className="flex gap-1.5">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <div
                          key={index}
                          className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${index < passwordStrength
                            ? passwordStrength <= 2
                              ? "bg-error"
                              : passwordStrength <= 4
                                ? "bg-warning"
                                : "bg-success"
                            : "bg-base-300"
                            }`}
                        />
                      ))}
                    </div>

                    <p className="text-xs text-base-content/45">
                      Use 8+ characters, uppercase, lowercase, numbers and symbols.
                    </p>
                  </div>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isBusy}
                aria-busy={submitting}
                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-primary to-info text-sm font-bold text-primary-content shadow-lg shadow-primary/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/25 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {submitting ? (
                  <>
                    <span className="loading loading-spinner loading-sm" />
                    {isSignup ? "Creating account..." : "Signing in..."}
                  </>
                ) : (
                  <>
                    {isSignup ? "Create account" : "Sign in"}
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <span className="h-px flex-1 bg-base-300" />
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-base-content/40">
                Or continue with
              </span>
              <span className="h-px flex-1 bg-base-300" />
            </div>

            {/* Google login */}
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={isBusy}
              aria-busy={googleSubmitting}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-base-300 bg-base-100 text-sm font-bold text-base-content transition-all duration-200 hover:border-primary/40 hover:bg-base-200/70 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {googleSubmitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <FcGoogle size={21} />
              )}

              {googleSubmitting
                ? "Connecting to Google..."
                : "Continue with Google"}
            </button>

            {/* Footer text */}
            <p className="mt-7 text-center text-xs leading-6 text-base-content/45">
              {isSignup ? (
                <>
                  By creating an account, you agree to our{" "}
                  <Link
                    href="/terms"
                    className="font-semibold text-primary hover:underline"
                  >
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    className="font-semibold text-primary hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </>
              ) : (
                <>
                  New to TicketFlow?{" "}
                  <button
                    type="button"
                    onClick={() => changeMode("signup")}
                    className="font-bold text-primary transition-colors hover:text-info"
                  >
                    Create an account
                  </button>
                </>
              )}
            </p>

            <div className="mt-6 flex items-center justify-center gap-2 text-[11px] font-medium text-base-content/35">
              <Check size={13} />
              Secure authentication powered by TicketFlow
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
