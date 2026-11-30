"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { ArrowLeft, ArrowRight, Armchair, Info } from "lucide-react";
import { api } from "@/lib/api";
import { SiteHeader } from "@/components/site-header";
import { useSession } from "@/store/session";

type Seat = { id: string; seatNumber: string; cabinClass: string; extraPrice: number; isAvailable: boolean; heldByYou: boolean };
type SeatLayout = { seats: Seat[] };
const currency = (minor: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(minor / 100);
function SeatButton({ seat, selected, onSelect }: { seat: Seat; selected: boolean; onSelect: () => void }) {
  const className = selected
    ? "border-[#f2da83] bg-[#d4af37] text-[#111]"
    : seat.isAvailable
      ? seat.extraPrice
        ? "border-[#d4af37]/45 bg-[#d4af37]/[.07] text-[#e7c660] hover:bg-[#d4af37]/20"
        : "border-white/15 bg-white/[.04] text-white/70 hover:border-[#d4af37]/70"
      : "cursor-not-allowed border-white/[.06] bg-white/[.025] text-white/20";
  return <button type="button" disabled={!seat.isAvailable && !selected} onClick={onSelect} aria-label={`Seat ${seat.seatNumber}${selected ? ", selected" : seat.isAvailable ? ", available" : ", unavailable"}`} title={`${seat.seatNumber}${seat.extraPrice ? ` · +${currency(seat.extraPrice)}` : ""}`} className={`grid aspect-square min-h-9 place-items-center rounded-lg border text-[10px] transition ${className}`}>{seat.seatNumber.slice(-1)}</button>;
}
export default function SeatSelectionPage() {
  const { flightId } = useParams<{ flightId: string }>();
  const router = useRouter();
  const token = useSession((state) => state.accessToken);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api<SeatLayout>(`/flights/${flightId}/seats`).then((result) => setSeats(result.seats)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load seats."));
  }, [flightId]);
  useEffect(() => {
    if (!token) return;
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL ?? (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1").replace(/\/api\/v1\/?$/, "");
    const socket = io(socketUrl, { auth: { token }, transports: ["websocket"] });
    socket.emit("flight:subscribe", flightId);
    socket.on("seat:availability", (update: { seatId: string; isAvailable: boolean }) => {
      setSeats((current) => current.map((seat) => seat.id === update.seatId && !selected.includes(seat.id) ? { ...seat, isAvailable: update.isAvailable } : seat));
    });
    return () => { socket.emit("flight:unsubscribe", flightId); socket.disconnect(); };
  }, [flightId, token, selected]);
  const rows = useMemo(() => {
    const map = new Map<number, Seat[]>();
    for (const seat of seats) {
      const row = Number(seat.seatNumber.match(/^\d+/)?.[0] ?? 0);
      map.set(row, [...(map.get(row) ?? []), seat]);
    }
    return [...map.entries()].sort(([a], [b]) => a - b);
  }, [seats]);
  async function toggle(seat: Seat) {
    if (!token) { router.push("/auth/login"); return; }
    setError("");
    if (selected.includes(seat.id)) {
      try { await api(`/flights/${flightId}/seats/${seat.id}/hold`, { method: "DELETE" }); setSelected((current) => current.filter((id) => id !== seat.id)); setSeats((current) => current.map((item) => item.id === seat.id ? { ...item, isAvailable: true } : item)); }
      catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to release this seat."); }
      return;
    }
    if (selected.length >= 9) { setError("Choose up to nine seats, one per traveler."); return; }
    try { await api(`/flights/${flightId}/seats/${seat.id}/hold`, { method: "PUT" }); setSelected((current) => [...current, seat.id]); setSeats((current) => current.map((item) => item.id === seat.id ? { ...item, isAvailable: false, heldByYou: true } : item)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "This seat could not be held."); setSeats((current) => current.map((item) => item.id === seat.id ? { ...item, isAvailable: false } : item)); }
  }
  async function continueBooking() {
    setBusy(true);
    try {
      const query = selected.length ? `&seats=${encodeURIComponent(selected.join(","))}` : "";
      router.push(`/booking?flightId=${encodeURIComponent(flightId)}${query}`);
    } finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell max-w-[900px] py-10"><Link href={`/flights/${flightId}`} className="inline-flex items-center gap-2 text-xs text-white/50"><ArrowLeft size={13} /> Flight details</Link><p className="mt-7 text-[10px] uppercase tracking-[.2em] text-[#dfbf58]">A seat that feels like yours</p><h1 className="serif mt-2 text-4xl">Choose your seat.</h1><p className="mt-2 text-sm text-[#9aa5bb]">Seats are held for ten minutes while you complete your booking.</p>
    <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_270px]"><section className="glass rounded-2xl p-6 sm:p-8"><div className="mb-6 flex flex-wrap gap-4 text-[10px] text-white/55"><span className="flex items-center gap-2"><i className="size-3 rounded-sm border border-white/25" />Available</span><span className="flex items-center gap-2"><i className="size-3 rounded-sm bg-[#d4af37]" />Selected</span><span className="flex items-center gap-2"><i className="size-3 rounded-sm bg-white/10" />Unavailable</span><span className="ml-auto flex items-center gap-1"><Info size={12} />Gold seats include extra legroom</span></div>
      <div className="mx-auto max-w-[460px] rounded-t-[140px] border-x border-t border-white/[.1] px-4 pb-7 pt-10 sm:px-8">{rows.map(([row, rowSeats]) => <div key={row} className="mb-3 grid grid-cols-[16px_repeat(3,minmax(0,1fr))_18px_repeat(3,minmax(0,1fr))] items-center gap-2 sm:gap-3"><span className="text-[9px] text-white/25">{row}</span>{rowSeats.slice(0, 3).map((seat) => <SeatButton key={seat.id} seat={seat} selected={selected.includes(seat.id)} onSelect={() => void toggle(seat)} />)}<span aria-hidden="true" />{rowSeats.slice(3, 6).map((seat) => <SeatButton key={seat.id} seat={seat} selected={selected.includes(seat.id)} onSelect={() => void toggle(seat)} />)}</div>)}</div>
      {seats.length === 0 && !error && <p className="py-8 text-center text-xs text-white/45">Loading available seats…</p>}{error && <p role="alert" className="mt-4 text-xs text-[#ffaaaa]">{error}</p>}</section>
      <aside className="glass h-fit rounded-2xl p-5"><Armchair size={17} className="text-[#e7c660]" /><p className="mt-4 text-xs text-white/50">Selected seats</p><p className="mt-1 text-lg">{selected.length ? `${selected.length} seat${selected.length === 1 ? "" : "s"}` : "No seat selected"}</p><p className="mt-2 text-[10px] leading-5 text-white/40">Seat prices, if applicable, are added to your fare at checkout.</p><button disabled={busy} onClick={() => void continueBooking()} className="gold-button mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold">Continue <ArrowRight size={14} /></button><Link href={`/booking?flightId=${encodeURIComponent(flightId)}`} className="mt-4 block text-center text-[10px] text-white/40 hover:text-white">Skip seat selection</Link></aside>
    </div></div></main>;
}
