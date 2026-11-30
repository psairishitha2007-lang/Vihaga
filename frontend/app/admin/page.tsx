"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BarChart3, Plane, Users, Wallet } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";
import { useSession } from "@/store/session";

type Overview = { users: number; bookings: number; flights: number; revenueMinorUnits: number };
type User = { id: string; email: string; firstName: string; lastName: string; role: string; createdAt: string };
export default function AdminPage() {
  const sessionUser = useSession((state) => state.user);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api<Overview>("/admin/overview"), api<{ users: User[] }>("/admin/users")])
      .then(([stats, userResult]) => { setOverview(stats); setUsers(userResult.users); })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load the admin dashboard."));
  }, []);
  const cards = overview ? [
    { label: "Registered travelers", value: overview.users.toLocaleString(), icon: Users },
    { label: "Bookings", value: overview.bookings.toLocaleString(), icon: BarChart3 },
    { label: "Flights", value: overview.flights.toLocaleString(), icon: Plane },
    { label: "Settled revenue", value: new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(overview.revenueMinorUnits / 100), icon: Wallet },
  ] : [];
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell py-10"><p className="text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">VIHAGA operations</p><h1 className="serif mt-2 text-4xl">Admin dashboard.</h1><p className="mt-2 text-sm text-[#9aa5bb]">A clear view of your travel community and operations.</p>{!sessionUser && <p className="mt-6 rounded-xl border border-white/10 bg-white/[.04] p-4 text-xs text-white/60"><Link className="text-[#e7c660]" href="/auth/login">Sign in</Link> with an authorized admin account to manage VIHAGA.</p>}{error && <p role="alert" className="mt-6 rounded-xl border border-[#ff5252]/20 bg-[#ff5252]/[.07] p-4 text-sm text-[#ffaaaa]">{error}</p>}
    <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{cards.map(({ label, value, icon: Icon }) => <article key={label} className="glass rounded-2xl p-5"><Icon size={16} className="text-[#e7c660]" /><p className="mt-4 text-[10px] uppercase tracking-[.12em] text-white/45">{label}</p><p className="mt-1 text-2xl font-medium">{value}</p></article>)}</div>
    <section className="glass mt-6 rounded-2xl p-5"><div className="flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[.16em] text-white/45">Access management</p><h2 className="serif mt-1 text-xl">Traveler accounts</h2></div><span className="text-xs text-white/40">{users.length} shown</span></div>{users.length > 0 && <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-xs"><thead className="text-[10px] uppercase tracking-[.12em] text-white/35"><tr><th className="pb-3">Traveler</th><th className="pb-3">Email</th><th className="pb-3">Role</th><th className="pb-3">Joined</th></tr></thead><tbody>{users.map((user) => <tr key={user.id} className="border-t border-white/[.07]"><td className="py-3 text-white/80">{user.firstName} {user.lastName}</td><td className="py-3 text-white/55">{user.email}</td><td className="py-3 text-[#e7c660]">{user.role}</td><td className="py-3 text-white/45">{new Date(user.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>}</section>
  </div></main>;
}
