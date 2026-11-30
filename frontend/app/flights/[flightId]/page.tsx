"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, BaggageClaim, Heart, Plane, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";
import { useSession } from "@/store/session";

type Flight = {
  id: string; flightNumber: string; departureAt: string; arrivalAt: string; durationMinutes: number; economyPrice: number; currency: string; status: string;
  airline: { name: string; iataCode: string }; aircraft: { model: string };
  departureAirport: { iataCode: string; city: string; name: string }; arrivalAirport: { iataCode: string; city: string; name: string };
  seats: { id: string; cabinClass: string; isAvailable: boolean }[];
};
const time = (value: string) => new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
export default function FlightDetailsPage() {
  const { flightId } = useParams<{ flightId: string }>();
  const router = useRouter();
  const user = useSession((state) => state.user);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => { api<{ flight: Flight }>(`/flights/${flightId}`).then(({ flight: data }) => setFlight(data)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load this flight.")); }, [flightId]);
  async function beginBooking() {
    if (!flight) return;
    router.push(`/booking?flightId=${encodeURIComponent(flight.id)}`);
  }
  async function toggleSaved() {
    if (!user) { router.push("/auth/login"); return; }
    if (!flight) return;
    try {
      if (saved) await api(`/wishlist/${flight.id}`, { method: "DELETE" });
      else await api("/wishlist", { method: "POST", body: JSON.stringify({ flightId: flight.id }) });
      setSaved(!saved);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to update your wishlist."); }
  }
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell py-9">
    <Link href="/search" className="inline-flex items-center gap-2 text-xs text-white/55"><ArrowLeft size={14} /> Search results</Link>
    {error && <p role="alert" className="glass mt-8 rounded-xl p-5 text-sm text-[#ffaaaa]">{error}</p>}
    {!flight && !error && <p className="mt-10 text-sm text-white/55">Loading flight details…</p>}
    {flight && <><div className="mt-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">A closer look at your journey</p><h1 className="serif mt-2 text-4xl">{flight.departureAirport.city} to {flight.arrivalAirport.city}</h1><p className="mt-2 text-sm text-white/50">{new Date(flight.departureAt).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} · {flight.airline.name}</p></div><button onClick={() => void toggleSaved()} className="soft-button inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs"><Heart size={14} className={saved ? "fill-[#d4af37] text-[#d4af37]" : ""} />{saved ? "Saved to wishlist" : "Save flight"}</button></div>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_340px]"><div className="grid gap-4">
        <section className="glass rounded-2xl p-6 sm:p-8"><div className="flex items-center gap-3 text-xs text-white/60"><span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-[#e7c660]">{flight.airline.iataCode}</span><span>{flight.airline.name} · {flight.flightNumber}<span className="mt-1 block text-[10px] text-white/35">{flight.aircraft.model}</span></span><span className="ml-auto rounded-full border border-emerald-300/20 bg-emerald-300/[.07] px-3 py-1 text-[10px] text-emerald-200">{flight.status.toLowerCase()}</span></div>
          <div className="my-8 grid grid-cols-[1fr_auto_1fr] items-center gap-3"><div><p className="text-3xl">{time(flight.departureAt)}</p><p className="mt-2 text-sm text-white/70">{flight.departureAirport.iataCode}</p><p className="mt-1 text-[11px] text-white/40">{flight.departureAirport.name}</p></div><div className="flex flex-col items-center text-[10px] text-white/40"><span>{Math.floor(flight.durationMinutes / 60)}h {flight.durationMinutes % 60}m</span><div className="my-2 flex w-24 items-center"><span className="size-1 rounded-full bg-[#d4af37]" /><span className="h-px flex-1 bg-white/25" /><Plane className="text-[#d4af37]" size={13} /><span className="h-px flex-1 bg-white/25" /><span className="size-1 rounded-full bg-[#d4af37]" /></div><span>Nonstop</span></div><div className="text-right"><p className="text-3xl">{time(flight.arrivalAt)}</p><p className="mt-2 text-sm text-white/70">{flight.arrivalAirport.iataCode}</p><p className="mt-1 text-[11px] text-white/40">{flight.arrivalAirport.name}</p></div></div>
        </section>
        <section className="glass rounded-2xl p-6"><h2 className="serif text-xl">Included in your journey</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><p className="flex items-start gap-3 text-xs leading-5 text-white/65"><BaggageClaim size={16} className="mt-0.5 shrink-0 text-[#e7c660]" />Cabin baggage included. Checked baggage depends on your selected fare.</p><p className="flex items-start gap-3 text-xs leading-5 text-white/65"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#e7c660]" />Your booking details are protected with secure checkout.</p><p className="flex items-start gap-3 text-xs leading-5 text-white/65"><BadgeCheck size={16} className="mt-0.5 shrink-0 text-[#e7c660]" />{flight.seats.filter((seat) => seat.isAvailable).length} seats currently available.</p></div><Link href={`/seats/${flight.id}`} className="soft-button mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs">Choose your seat <ArrowRight size={13} /></Link></section>
      </div>
      <aside className="glass h-fit rounded-2xl p-6"><p className="text-xs uppercase tracking-[.14em] text-white/45">Your fare</p><p className="serif mt-2 text-3xl">{new Intl.NumberFormat(undefined, { style: "currency", currency: flight.currency }).format(flight.economyPrice / 100)}<span className="ml-1 text-xs text-white/40">/ traveler</span></p><p className="mt-2 text-[11px] text-white/45">Economy · taxes included at checkout</p><div className="my-5 border-t border-white/[.09]" /><div className="flex justify-between text-xs text-white/55"><span>Flight</span><span>{flight.flightNumber}</span></div><div className="mt-3 flex justify-between text-xs text-white/55"><span>Aircraft</span><span>{flight.aircraft.model}</span></div><button onClick={beginBooking} className="gold-button mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold">Continue to passengers <ArrowRight size={15} /></button><p className="mt-3 text-center text-[10px] text-white/35">No payment is taken until checkout.</p></aside>
      </div></>}
  </div></main>;
}
