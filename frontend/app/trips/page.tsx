"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, PlaneTakeoff } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";
import { useSession } from "@/store/session";

type Trip = { id: string; reference: string; status: string; total: number; currency: string; createdAt: string; tickets: { flight: { id: string; flightNumber: string; departureAt: string; arrivalAt: string; airline: { name: string }; departureAirport: { city: string; iataCode: string }; arrivalAirport: { city: string; iataCode: string } }; passenger: { firstName: string; lastName: string } }[] };
export default function TripsPage() {
  const user = useSession((state) => state.user);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api<{ bookings: Trip[] }>("/bookings").then(({ bookings }) => setTrips(bookings)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load trips.")).finally(() => setLoading(false));
  }, []);
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell py-11"><p className="text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">Your VIHAGA</p><h1 className="serif mt-2 text-4xl">Journeys, together.</h1><p className="mt-2 text-sm text-[#9aa5bb]">{user ? `Welcome back, ${user.firstName}.` : "Sign in to find your bookings."}</p>
    {!user && <div className="glass mt-8 rounded-2xl p-7"><p className="text-sm text-white/70">Sign in to view and manage your bookings securely.</p><Link href="/auth/login" className="gold-button mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold">Sign in <ArrowRight size={14} /></Link></div>}
    {user && error && <p role="alert" className="glass mt-8 rounded-xl p-5 text-sm text-[#ffaaaa]">{error}</p>}
    {user && loading && <p className="mt-8 text-sm text-white/50">Gathering your journeys…</p>}
    {user && !loading && !error && !trips.length && <div className="glass mt-8 rounded-2xl py-14 text-center"><PlaneTakeoff className="mx-auto text-[#d4af37]" size={25} /><h2 className="serif mt-4 text-2xl">A new story is waiting.</h2><p className="mt-2 text-sm text-white/45">Your bookings will appear here as soon as you find your next flight.</p><Link href="/" className="gold-button mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold">Find a journey <ArrowRight size={14} /></Link></div>}
    <div className="mt-7 grid gap-4">{trips.map((trip) => <article key={trip.id} className="glass rounded-2xl p-6"><div className="flex flex-wrap items-center justify-between gap-3"><span className="text-[10px] uppercase tracking-[.14em] text-white/45">Booking reference <span className="ml-1 font-mono text-[#e7c660]">{trip.reference}</span></span><span className="rounded-full border border-white/10 px-3 py-1 text-[10px] text-white/65">{trip.status}</span></div>{trip.tickets.map((ticket) => <div key={ticket.flight.flightNumber} className="mt-5 grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto]"><div><p className="serif text-xl">{ticket.flight.departureAirport.city}</p><p className="mt-1 text-[11px] text-white/45">{ticket.flight.departureAirport.iataCode} · {new Date(ticket.flight.departureAt).toLocaleString()}</p></div><PlaneTakeoff size={16} className="hidden text-[#d4af37] sm:block" /><div><p className="serif text-xl">{ticket.flight.arrivalAirport.city}</p><p className="mt-1 text-[11px] text-white/45">{ticket.flight.arrivalAirport.iataCode} · {ticket.flight.airline.name}</p></div><Link href={`/track?flight=${encodeURIComponent(ticket.flight.id)}`} className="soft-button inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs">Track <ArrowRight size={13} /></Link></div>)}<div className="mt-5 flex items-center gap-2 border-t border-white/[.08] pt-4 text-[11px] text-white/40"><CalendarDays size={13} /> Booked {new Date(trip.createdAt).toLocaleDateString()} <span className="ml-auto text-sm text-white/75">{new Intl.NumberFormat(undefined, { style: "currency", currency: trip.currency }).format(trip.total / 100)}</span></div></article>)}</div>
  </div></main>;
}
