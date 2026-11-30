"use client";

import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { SiteHeader } from "@/components/site-header";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;
type Intent = { clientSecret: string };

function CheckoutForm({ bookingId }: { bookingId: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!stripe || !elements) return;
    setError(""); setBusy(true);
    const result = await stripe.confirmPayment({ elements, confirmParams: { return_url: `${window.location.origin}/payment-success?bookingId=${encodeURIComponent(bookingId)}` } });
    if (result.error) { setError(result.error.message ?? "Your payment could not be completed. Please try again."); setBusy(false); }
  }
  return <form onSubmit={submit} className="glass rounded-2xl p-6 sm:p-8"><div className="mb-5 flex items-center gap-2 text-sm"><LockKeyhole size={15} className="text-[#e7c660]" /> Secure checkout</div><PaymentElement options={{ layout: "tabs" }} /><p className="mt-4 flex items-center gap-2 text-[10px] text-white/40"><ShieldCheck size={13} className="text-emerald-300" /> Payments are encrypted and processed securely by Stripe.</p>{error && <p role="alert" className="mt-4 text-xs text-[#ffaaaa]">{error}</p>}<button disabled={!stripe || busy} className="gold-button mt-6 w-full rounded-xl py-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-55">{busy ? "Processing securely…" : "Pay securely"}</button></form>;
}

function PaymentContent() {
  const params = useSearchParams();
  const bookingId = params.get("bookingId") ?? "";
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!bookingId) return;
    api<Intent>("/payments/intent", { method: "POST", body: JSON.stringify({ bookingId }) }).then((result) => setSecret(result.clientSecret)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "We couldn’t prepare secure payment."));
  }, [bookingId]);
  const displayError = error || (!bookingId ? "A booking is required to proceed to payment." : "");
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell max-w-[740px] py-12"><p className="text-[10px] uppercase tracking-[.2em] text-[#dfbf58]">The last little detail</p><h1 className="serif mt-2 text-4xl">Your journey, secured.</h1><p className="mb-7 mt-2 text-sm text-[#9aa5bb]">Complete your payment through our encrypted checkout.</p>{displayError && <div role="alert" className="glass rounded-2xl p-6 text-sm text-[#ffaaaa]">{displayError}<p className="mt-3"><Link className="text-[#e7c660]" href="/trips">View your trips</Link></p></div>}{secret && stripePromise && <Elements stripe={stripePromise} options={{ clientSecret: secret, appearance: { theme: "night", variables: { colorPrimary: "#d4af37", colorBackground: "#0b1020", colorText: "#ffffff", borderRadius: "10px" } } }}><CheckoutForm bookingId={bookingId} /></Elements>}{secret && !stripePromise && <p role="alert" className="text-sm text-[#ffaaaa]">Card payments are not configured. Please contact support.</p>}{!secret && !displayError && <p className="glass rounded-2xl p-6 text-sm text-white/50">Preparing your secure payment…</p>}</div></main>;
}
export function PaymentCheckout() { return <Suspense fallback={<div className="p-10 text-center text-sm text-white/50">Preparing checkout…</div>}><PaymentContent /></Suspense>; }
