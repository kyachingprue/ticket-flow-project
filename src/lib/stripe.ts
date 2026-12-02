import Stripe from "stripe";
import { getCurrencyMinorUnitDigits } from "@/lib/currency";

let stripeClient: Stripe | null = null;

export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) throw new Error("STRIPE_SECRET_KEY is not configured.");
  stripeClient ??= new Stripe(secretKey);
  return stripeClient;
}

export function getStripeCurrency() {
  const currency = (process.env.STRIPE_CURRENCY ?? "bdt").trim().toLowerCase();
  if (!/^[a-z]{3}$/.test(currency)) throw new Error("STRIPE_CURRENCY must be a three-letter ISO currency code.");
  getCurrencyMinorUnitDigits(currency);
  return currency;
}
