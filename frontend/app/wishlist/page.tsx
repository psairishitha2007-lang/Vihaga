"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Heart, Trash2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";
import { useSession } from "@/store/session";

type Saved = { id: string; flight: { id: string; flightNumber: string; departureAt: string; airline: { name: string }; departureAirport: { city: string; iataCode: string }; arrivalAirport: { city: string; iataCode: string } } };
export default function WishlistPage() {
  const user = useSession((state) => state.user);
  const [items, setItems] = useState<Saved[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { if (user) api<{ items: Saved[] }>("/wishlist").then(({ items: saved }) => setItems(saved)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load saved flights.")); }, [user]);
  async function remove(flightId: string) {
    try { await api(`/wishlist/${flightId}`, { method: "DELETE" }); setItems((current) => current.filter((item) => item.flight.id !== flightId)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to remove this flight."); }
  }
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell max-w-[820px] py-12"><p className="text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">Saved for later</p><h1 className="serif mt-2 text-4xl">Your wishlist.</h1><p className="mt-3 text-sm text-[#9aa5bb]">Keep the journeys you’re considering close.</p>{!user && <p className="glass mt-7 rounded-xl p-5 text-xs text-white/55">Sign in to keep your favorite flights in one place.</p>}{error && <p role="alert" className="mt-5 text-xs text-[#ffaaaa]">{error}</p>}{user && !items.length && !error && <div className="glass mt-7 rounded-2xl py-14 text-center"><Heart className="mx-auto text-[#e7c660]" size={21} /><p className="mt-4 text-sm text-white/65">A little room for possibility.</p><p className="mt-2 text-xs text-white/40">Save a flight from its detail page to find it here.</p><Link href="/" className="gold-button mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold">Discover flights <ArrowRight size={13} /></Link></div>}<div className="mt-5 grid gap-3">{items.map(({ flight }) => <article key={flight.id} className="glass flex flex-wrap items-center justify-between gap-4 rounded-xl p-5"><div><p className="text-[10px] text-[#e7c660]">{flight.airline.name} · {flight.flightNumber}</p><h2 className="serif mt-2 text-xl">{flight.departureAirport.city} <span className="text-[#d4af37]">→</span> {flight.arrivalAirport.city}</h2><p className="mt-1 text-[10px] text-white/40">{new Date(flight.departureAt).toLocaleString()}</p></div><div className="flex items-center gap-2"><Link href={`/flights/${flight.id}`} className="gold-button rounded-lg px-4 py-2.5 text-xs font-semibold">View flight</Link><button onClick={() => void remove(flight.id)} aria-label="Remove saved flight" className="soft-button rounded-lg p-2.5 text-white/65"><Trash2 size={14} /></button></div></article>)}</div></div></main>;
}
