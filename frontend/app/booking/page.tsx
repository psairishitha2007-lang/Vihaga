"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, PlaneTakeoff, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { SiteHeader } from "@/components/site-header";
import { useSession } from "@/store/session";

function BookingForm() {
  const search = useSearchParams();
  const router = useRouter();
  const user = useSession((state) => state.user);
  const [count, setCount] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const flightId = search.get("flightId") ?? "";
  const seatIds = (search.get("seats") ?? "").split(",").filter(Boolean);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) { router.push("/auth/login"); return; }
    if (!flightId) { setError("Please select a flight before entering passenger details."); return; }
    const form = new FormData(event.currentTarget);
    const passengers = Array.from({ length: count }, (_, index) => ({
      firstName: String(form.get(`firstName-${index}`) ?? ""),
      lastName: String(form.get(`lastName-${index}`) ?? ""),
    }));
    setBusy(true); setError("");
    try {
      if (seatIds.length && seatIds.length !== passengers.length) { setError(`You selected ${seatIds.length} seat${seatIds.length === 1 ? "" : "s"} for ${passengers.length} traveler${passengers.length === 1 ? "" : "s"}. Choose a matching number of seats.`); return; }
      const { booking } = await api<{ booking: { id: string } }>("/bookings", { method: "POST", body: JSON.stringify({ flightId, passengers, seatIds }) });
      router.push(`/payments?bookingId=${encodeURIComponent(booking.id)}`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "We couldn’t create this booking."); }
    finally { setBusy(false); }
  }
  const inputStyle = "mt-2 w-full rounded-xl border border-white/[.12] bg-[#080b16] px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#d4af37]/60";
  return <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[1fr_340px]">
    <section className="glass rounded-2xl p-6 sm:p-8"><div className="flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[.2em] text-[#dfbf58]">Traveler details</p><h2 className="serif mt-2 text-2xl">Who’s coming along?</h2></div><label className="text-xs text-white/55">Travelers <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="ml-2 rounded-lg border border-white/10 bg-[#0b1020] p-2 text-white">{[1,2,3,4,5,6].map((n) => <option key={n}>{n}</option>)}</select></label></div>
      <div className="mt-6 grid gap-4">{Array.from({ length: count }, (_, index) => <fieldset key={index} className="grid gap-3 rounded-xl border border-white/[.08] p-4 sm:grid-cols-2"><legend className="px-2 text-xs text-white/70">Traveler {index + 1}</legend><label className="text-xs text-white/55">First name, as on ID<input name={`firstName-${index}`} autoComplete="given-name" required maxLength={80} className={inputStyle} /></label><label className="text-xs text-white/55">Last name, as on ID<input name={`lastName-${index}`} autoComplete="family-name" required maxLength={80} className={inputStyle} /></label></fieldset>)}</div>
      <p className="mt-5 flex items-center gap-2 text-[11px] leading-5 text-white/40"><ShieldCheck size={14} className="shrink-0 text-[#e7c660]" />Enter traveler names exactly as they appear on their travel identification.</p>
      {error && <p role="alert" className="mt-4 text-xs text-[#ffaaaa]">{error}</p>}
      <button disabled={busy} className="gold-button mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold disabled:opacity-60">{busy ? "Securing your booking…" : "Continue to secure payment"} <ArrowRight size={15} /></button>
    </section>
    <aside className="glass h-fit rounded-2xl p-6"><p className="text-[10px] uppercase tracking-[.18em] text-white/45">Your booking</p><div className="mt-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/[.07] text-[#e7c660]"><PlaneTakeoff size={17} /></span><span className="text-xs leading-5 text-white/65">Flight details will be confirmed with your selected itinerary.</span></div><div className="my-5 border-t border-white/[.08]" /><p className="text-[11px] leading-5 text-white/40">Your final fare, taxes, and available extras are shown before payment. You won’t be charged at this step.</p><Link href="/search" className="mt-4 inline-flex items-center gap-2 text-xs text-[#e7c660]"><ArrowLeft size={13} /> Choose a different flight</Link></aside>
  </form>;
}
export default function BookingPage() {
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell py-9"><p className="text-[10px] uppercase tracking-[.2em] text-[#dfbf58]">One more step to somewhere wonderful</p><h1 className="serif mt-2 text-4xl">Make it yours.</h1><p className="mb-8 mt-2 text-sm text-[#9aa5bb]">Tell us who’s traveling. We’ll take care of the rest.</p><Suspense fallback={<p className="text-sm text-white/50">Preparing your booking…</p>}><BookingForm /></Suspense></div></main>;
}
