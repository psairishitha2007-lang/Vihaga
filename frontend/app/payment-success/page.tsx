"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Download, Plane, Share2 } from "lucide-react";
import { api } from "@/lib/api";
import { SiteHeader } from "@/components/site-header";

function Confirmation() {
  const params = useSearchParams();
  const bookingId = params.get("bookingId") ?? "";
  const [reference, setReference] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!bookingId) return;
    let active = true;
    async function checkBooking() {
      try {
        for (let attempt = 0; attempt < 6; attempt++) {
          const { booking } = await api<{ booking: { reference: string; status: string } }>(`/bookings/${bookingId}`);
          if (!active) return;
          setReference(booking.reference);
          if (booking.status === "CONFIRMED") { setConfirmed(true); return; }
          await new Promise((resolve) => setTimeout(resolve, 2000));
        }
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Unable to verify your booking.");
      }
    }
    void checkBooking();
    return () => { active = false; };
  }, [bookingId]);
  async function share() {
    if (navigator.share) await navigator.share({ title: "My VIHAGA journey", text: `Booking reference ${reference}`, url: window.location.href });
    else await navigator.clipboard.writeText(`${window.location.origin}/trips`);
  }
  const displayError = error || (!bookingId ? "Your booking reference is missing." : "");
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell grid min-h-[70vh] max-w-[660px] place-items-center py-16"><section className="glass w-full rounded-[24px] p-8 text-center sm:p-12"><span className={`mx-auto grid size-14 place-items-center rounded-full border ${confirmed ? "border-emerald-300/25 bg-emerald-300/[.08] text-emerald-200" : "border-[#d4af37]/25 bg-[#d4af37]/[.08] text-[#e7c660]"}`}>{confirmed ? <BadgeCheck size={26} /> : <Plane size={22} />}</span><p className="mt-6 text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">{confirmed ? "A new journey begins" : "Confirming your payment"}</p><h1 className="serif mt-2 text-4xl">{confirmed ? "You’re going places." : "One moment, please."}</h1><p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#9aa5bb]">{confirmed ? "Your payment is confirmed. Your booking details are ready in My trips." : "We’re checking your booking with our payment partner. Please allow a moment for confirmation."}</p>{displayError && <p role="alert" className="mt-4 text-xs text-[#ffaaaa]">{displayError}</p>}{reference && <div className="mt-6 rounded-xl border border-white/[.09] bg-white/[.03] p-4"><p className="text-[10px] uppercase tracking-[.16em] text-white/45">Booking reference</p><p className="mt-2 font-mono text-lg tracking-[.15em] text-[#ecd27d]">{reference}</p></div>}<div className="mt-7 flex flex-wrap justify-center gap-3"><Link href="/trips" className="gold-button inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold"><Plane size={14} /> View my trips</Link><button onClick={share} className="soft-button inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs"><Share2 size={14} /> Share journey</button><button onClick={() => window.print()} className="soft-button inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs"><Download size={14} /> Save confirmation</button></div></section></div></main>;
}
export default function SuccessPage() { return <Suspense fallback={<div className="p-12 text-center text-white/50">Checking your booking…</div>}><Confirmation /></Suspense>; }
