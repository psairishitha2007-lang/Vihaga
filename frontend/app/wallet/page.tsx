"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, LockKeyhole, WalletCards } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";
import { useSession } from "@/store/session";

export default function WalletPage() {
  const user = useSession((state) => state.user);
  const [amount, setAmount] = useState<number | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (user) api<{ paidAmountMinorUnits: number }>("/users/wallet").then(({ paidAmountMinorUnits }) => setAmount(paidAmountMinorUnits)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load your wallet.")); }, [user]);
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell max-w-[780px] py-12"><p className="text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">Your travel wallet</p><h1 className="serif mt-2 text-4xl">Every detail, in one place.</h1><p className="mt-3 text-sm text-[#9aa5bb]">A clear view of your VIHAGA journey payments.</p>{!user && <div className="glass mt-7 rounded-2xl p-6 text-sm text-white/60"><Link className="text-[#e7c660]" href="/auth/login">Sign in</Link> to view your account activity.</div>}{error && <p role="alert" className="mt-5 text-xs text-[#ffaaaa]">{error}</p>}{user && <><div className="glass mt-7 rounded-2xl p-6"><WalletCards size={19} className="text-[#e7c660]" /><p className="mt-4 text-[10px] uppercase tracking-[.16em] text-white/45">Confirmed VIHAGA payments</p><p className="mt-2 text-3xl">{amount === null ? "—" : new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(amount / 100)}</p><p className="mt-2 text-xs text-white/40">This total reflects successfully completed payments.</p></div><div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[.08] p-4 text-xs text-white/50"><LockKeyhole size={15} className="text-[#e7c660]" />Payment card details are handled by Stripe and are never stored in your VIHAGA wallet.</div><Link href="/trips" className="mt-5 inline-flex items-center gap-2 text-xs text-[#e7c660]">View your bookings <ArrowRight size={14} /></Link></>}</div></main>;
}
