"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Clock3, Plane, SlidersHorizontal } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { api } from "@/lib/api";

type Flight = {
  id: string; flightNumber: string; departureAt: string; arrivalAt: string; durationMinutes: number;
  price: number; currency: string; status: string;
  airline: { name: string; iataCode: string };
  aircraft: { model: string };
  departureAirport: { iataCode: string; city: string };
  arrivalAirport: { iataCode: string; city: string };
};
type Results = { flights: Flight[]; total: number };
const money = (minor: number, currency: string) => new Intl.NumberFormat(undefined, { style: "currency", currency }).format(minor / 100);
const clock = (date: string) => new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const duration = (minutes: number) => `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

function SearchResults() {
  const params = useSearchParams();
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const depart = params.get("depart") ?? "";
  const cabin = params.get("cabin") ?? "Economy";
  const travelers = params.get("travelers") ?? "1";
  const [result, setResult] = useState<{ queryKey: string; flights: Flight[]; error: string } | null>(null);
  const [sort, setSort] = useState("recommended");
  const [maxPrice, setMaxPrice] = useState(500000);
  const queryKey = new URLSearchParams({ from, to, depart, cabin, travelers }).toString();
  const validQuery = Boolean(from && to && depart);
  const results = useMemo(() => result?.queryKey === queryKey ? result.flights : [], [result, queryKey]);
  const loading = validQuery && result?.queryKey !== queryKey;
  const error = validQuery
    ? result?.queryKey === queryKey ? result.error : ""
    : "Choose your departure, destination, and date to see available flights.";

  useEffect(() => {
    if (!validQuery) return;
    let active = true;
    api<Results>(`/flights?${queryKey}`)
      .then(({ flights }) => { if (active) setResult({ queryKey, flights, error: "" }); })
      .catch((reason: unknown) => {
        if (active) setResult({ queryKey, flights: [], error: reason instanceof Error ? reason.message : "Unable to load flights." });
      });
    return () => { active = false; };
  }, [queryKey, validQuery]);

  const visible = useMemo(() => [...results]
    .filter((flight) => flight.price <= maxPrice)
    .sort((a, b) => sort === "cheapest" ? a.price - b.price : sort === "fastest" ? a.durationMinutes - b.durationMinutes : a.departureAt.localeCompare(b.departureAt)), [results, maxPrice, sort]);
  const dateLabel = depart ? new Date(`${depart}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) : "Select a date";

  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div>
    <div className="section-shell pb-20 pt-9">
      <Link href="/" className="inline-flex items-center gap-2 text-xs text-white/55 hover:text-white"><ArrowLeft size={14} /> Back to search</Link>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-5"><div><p className="text-[10px] uppercase tracking-[.2em] text-[#d9ba54]">Your journey, taking shape</p><h1 className="serif mt-2 text-3xl sm:text-4xl">{from || "—"} <span className="mx-2 text-[#d4af37]">→</span> {to || "—"}</h1><p className="mt-2 text-sm text-[#9aa5bb]">{dateLabel} · {travelers} traveler{travelers === "1" ? "" : "s"} · {cabin}</p></div><div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-4 py-2 text-xs text-white/65"><Plane size={13} className="text-[#e7c660]" /> Live availability</div></div>
      <div className="mt-8 grid gap-5 lg:grid-cols-[230px_1fr]">
        <aside className="glass h-fit rounded-2xl p-5"><div className="flex items-center gap-2 text-sm font-medium"><SlidersHorizontal size={15} className="text-[#e7c660]" /> Refine results</div><label className="mt-6 block text-xs text-white/65">Maximum fare <span className="float-right text-white">{money(maxPrice, "USD")}</span><input aria-label="Maximum fare" type="range" min="10000" max="500000" step="5000" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="mt-3 w-full accent-[#d4af37]" /></label><div className="mt-6 border-t border-white/[.08] pt-5"><p className="text-xs text-white/70">Stops</p><label className="mt-3 flex items-center gap-2 text-xs text-white/55"><input type="checkbox" className="accent-[#d4af37]" /> Nonstop only</label></div><div className="mt-5 border-t border-white/[.08] pt-5"><p className="text-xs text-white/70">Flight time</p><p className="mt-2 text-[11px] leading-5 text-white/40">Compare the total journey duration for each available flight.</p></div></aside>
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-white/50">{loading ? "Finding available flights…" : error ? "Availability unavailable" : `${visible.length} available flight${visible.length === 1 ? "" : "s"}`}</p><label className="flex items-center gap-2 text-xs text-white/55">Sort by <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-white/10 bg-[#0b1020] px-3 py-2 text-xs text-white outline-none"><option value="recommended">Recommended</option><option value="cheapest">Lowest fare</option><option value="fastest">Fastest</option></select></label></div>
          {error && <div role="alert" className="glass rounded-2xl p-6 text-sm text-[#ffaaaa]">{error}<p className="mt-2 text-xs text-white/45">Please check your connection or try again shortly.</p></div>}
          {!loading && !error && visible.length === 0 && <div className="glass rounded-2xl px-6 py-14 text-center"><Plane className="mx-auto text-[#d4af37]" size={24} /><h2 className="serif mt-4 text-2xl">No flights found just yet.</h2><p className="mt-2 text-sm text-white/50">Try another date or route. We’ll be here when you’re ready.</p><Link href="/" className="gold-button mt-6 inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold">Search another journey <ArrowRight size={14} /></Link></div>}
          <div className="grid gap-3">{visible.map((flight) => <article key={flight.id} className="glass rounded-2xl p-5 transition hover:border-[#d4af37]/35 sm:p-6"><div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center"><div><div className="flex items-center gap-2 text-xs text-white/65"><span className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-[10px] text-[#e7c660]">{flight.airline.iataCode}</span><span>{flight.airline.name}</span><span className="text-white/35">·</span><span>{flight.flightNumber}</span></div><div className="mt-5 flex flex-wrap items-center gap-4 sm:gap-8"><div><p className="text-xl font-medium">{clock(flight.departureAt)}</p><p className="mt-1 text-[11px] text-white/45">{flight.departureAirport.iataCode} · {flight.departureAirport.city}</p></div><div className="min-w-[88px] text-center text-[10px] text-white/40"><p>{duration(flight.durationMinutes)}</p><div className="my-2 flex items-center"><span className="size-1 rounded-full bg-[#d4af37]" /><span className="h-px flex-1 bg-white/20" /><Plane size={12} className="text-[#d4af37]" /><span className="h-px flex-1 bg-white/20" /><span className="size-1 rounded-full bg-[#d4af37]" /></div><p>Nonstop</p></div><div><p className="text-xl font-medium">{clock(flight.arrivalAt)}</p><p className="mt-1 text-[11px] text-white/45">{flight.arrivalAirport.iataCode} · {flight.arrivalAirport.city}</p></div></div><div className="mt-3 flex items-center gap-2 text-[10px] text-white/40"><Clock3 size={12} /> {flight.aircraft.model} · {flight.status.toLowerCase()}</div></div><div className="flex items-center justify-between border-t border-white/[.08] pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0"><span className="text-xl font-semibold text-[#ecd27d]">{money(flight.price, flight.currency)}</span><Link href={`/flights/${flight.id}`} className="gold-button mt-2 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold">Choose flight <ArrowRight size={13} /></Link></div></div></article>)}</div>
        </section>
      </div>
    </div><SiteFooter />
  </main>;
}

export default function SearchPage() {
  return <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#050816] text-sm text-white/50">Finding your journey…</main>}><SearchResults /></Suspense>;
}
