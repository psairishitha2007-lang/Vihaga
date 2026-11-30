"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Bell, Globe2, Plane, WalletCards } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";
import { useSession } from "@/store/session";

export default function DashboardPage() {
  const user = useSession((state) => state.user);
  const [stats, setStats] = useState<{ loyalty: { miles: number; tier: string } | null; paidAmountMinorUnits: number } | null>(null);
  useEffect(() => { api<typeof stats>("/users/wallet").then(setStats).catch(() => setStats(null)); }, []);
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell py-11"><p className="text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">Your VIHAGA</p><h1 className="serif mt-2 text-4xl">{user ? `Welcome, ${user.firstName}.` : "Your journey, together."}</h1><p className="mt-2 text-sm text-[#9aa5bb]">A little more personal, wherever you’re headed.</p>{!user && <div className="glass mt-7 rounded-2xl p-5 text-sm text-white/60"><Link className="text-[#e7c660]" href="/auth/login">Sign in</Link> to see your upcoming journeys and rewards.</div>}
    <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[{ label: "My journeys", value: "Bookings and tickets", icon: Plane, href: "/trips" }, { label: "Travel rewards", value: `${stats?.loyalty?.miles ?? 0} miles`, icon: Globe2, href: "/loyalty" }, { label: "Travel wallet", value: stats ? new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(stats.paidAmountMinorUnits / 100) : "View payments", icon: WalletCards, href: "/wallet" }, { label: "Notifications", value: "Journey updates", icon: Bell, href: "/notifications" }].map(({ label, value, icon: Icon, href }) => <Link key={href} href={href} className="glass rounded-2xl p-5 transition hover:border-[#d4af37]/35"><Icon size={17} className="text-[#e7c660]" /><p className="mt-4 text-xs text-white/55">{label}</p><div className="mt-1 flex items-center justify-between gap-2 text-sm">{value}<ArrowRight size={14} className="shrink-0 text-[#e7c660]" /></div></Link>)}</div>
    <div className="glass mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6"><div><p className="text-[10px] uppercase tracking-[.16em] text-[#e7c660]">{stats?.loyalty?.tier ?? "VIHAGA JOURNEYS"}</p><h2 className="serif mt-2 text-2xl">Good things come around.</h2><p className="mt-2 text-xs text-white/45">Every journey brings the next one a little closer.</p></div><Link href="/loyalty" className="soft-button rounded-xl px-5 py-3 text-xs">Discover rewards</Link></div>
  </div></main>;
}
