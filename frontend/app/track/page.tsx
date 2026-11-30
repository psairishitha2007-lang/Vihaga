"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Plane, Radio } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";

type Flight = { flightNumber: string; status: string; departureAt: string; arrivalAt: string; airline: { name: string }; departureAirport: { city: string; iataCode: string }; arrivalAirport: { city: string; iataCode: string } };
function Tracker() {
  const params = useSearchParams();
  const [flightId, setFlightId] = useState(params.get("flight") ?? "");
  const [flight, setFlight] = useState<Flight | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function search(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setFlight(null);
    try { const result = await api<{ flight: Flight }>(`/flights/track/${encodeURIComponent(flightId.trim())}`); setFlight(result.flight); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to find that flight."); }
    finally { setBusy(false); }
  }
  const date = (value: string) => new Date(value).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  return <main className="section-shell py-12"><div className="mx-auto max-w-[740px]"><p className="text-[10px] uppercase tracking-[.23em] text-[#dfbf58]">Know before you go</p><h1 className="serif mt-3 text-5xl">Your flight, in view.</h1><p className="mt-3 text-sm text-[#9aa5bb]">Look up a flight using its VIHAGA flight ID.</p><form onSubmit={search} className="glass mt-7 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row"><label htmlFor="flight-id" className="sr-only">Flight ID</label><input id="flight-id" required value={flightId} onChange={(e) => setFlightId(e.target.value)} placeholder="Enter your flight ID" className="min-w-0 flex-1 rounded-xl border border-white/[.1] bg-[#080b16] px-4 py-3 text-sm outline-none focus:border-[#d4af37]/60" /><button disabled={busy} className="gold-button inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold">{busy ? "Checking…" : "Check flight"} <ArrowRight size={14} /></button></form>{error && <p role="alert" className="mt-4 text-sm text-[#ffaaaa]">{error}</p>}{flight && <article className="glass mt-5 rounded-2xl p-6"><div className="flex items-center gap-2 text-xs text-[#e7c660]"><Radio size={14} /> Live flight record</div><div className="mt-4 flex items-center justify-between"><div><p className="text-3xl">{flight.departureAirport.iataCode}</p><p className="mt-1 text-xs text-white/50">{flight.departureAirport.city}</p><p className="mt-2 text-[10px] text-white/40">{date(flight.departureAt)}</p></div><Plane size={18} className="text-[#d4af37]" /><div className="text-right"><p className="text-3xl">{flight.arrivalAirport.iataCode}</p><p className="mt-1 text-xs text-white/50">{flight.arrivalAirport.city}</p><p className="mt-2 text-[10px] text-white/40">{date(flight.arrivalAt)}</p></div></div><div className="mt-5 flex items-center justify-between border-t border-white/[.08] pt-4 text-xs"><span className="text-white/50">{flight.airline.name} · {flight.flightNumber}</span><span className="rounded-full border border-emerald-200/20 bg-emerald-200/[.06] px-3 py-1 text-emerald-200">{flight.status}</span></div></article>}</div></main>;
}
export default function TrackPage() { return <><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><Suspense fallback={<div className="p-12 text-center text-white/50">Preparing flight tracker…</div>}><Tracker /></Suspense></>; }
