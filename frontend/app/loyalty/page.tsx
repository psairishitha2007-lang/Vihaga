"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";
import { useSession } from "@/store/session";

type Account = { memberNumber: string; tier: string; miles: number };
export default function LoyaltyPage() {
  const user = useSession((state) => state.user);
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (user) api<{ account: Account | null }>("/loyalty").then(({ account: result }) => setAccount(result)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load rewards.")); }, [user]);
  async function join() {
    setBusy(true); setError("");
    try { const result = await api<{ account: Account }>("/loyalty", { method: "POST" }); setAccount(result.account); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to join the program."); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><section className="section-shell max-w-[820px] py-12"><p className="text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">The finer things</p><h1 className="serif mt-2 text-4xl">A little more rewarding.</h1><p className="mt-3 text-sm text-[#9aa5bb]">A personal travel membership that makes every journey count.</p><div className="relative mt-8 overflow-hidden rounded-[24px] border border-[#d4af37]/35 bg-[radial-gradient(ellipse_at_85%_10%,rgba(212,175,55,.16),transparent_40%),linear-gradient(125deg,#181a2a,#0b1020)] p-7 sm:p-10"><Sparkles size={18} className="text-[#ecd27d]" /><p className="mt-10 text-[10px] uppercase tracking-[.25em] text-[#e7c660]">VIHAGA · JOURNEYS</p><p className="serif mt-2 text-3xl">{account ? `${account.tier} member` : "Your own little corner of the world."}</p>{account ? <><p className="mt-2 font-mono text-xs tracking-[.12em] text-white/45">{account.memberNumber}</p><div className="mt-7 flex items-end justify-between"><span className="text-[10px] uppercase tracking-[.15em] text-white/45">Your miles</span><span className="text-2xl text-[#ecd27d]">{account.miles.toLocaleString()}</span></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[18%] rounded-full bg-gradient-to-r from-[#c59b2b] to-[#f4d875]" /></div><p className="mt-2 text-[10px] text-white/40">Keep traveling to discover new member benefits.</p></> : <p className="mt-2 max-w-md text-xs leading-5 text-[#a2aec3]">Join VIHAGA Journeys to collect miles and make your next escape a little more rewarding.</p>}</div>{!account && user && <button onClick={join} disabled={busy} className="gold-button mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold">{busy ? "Joining…" : "Join VIHAGA Journeys"} <ArrowRight size={14} /></button>}{!user && <Link href="/auth/login" className="gold-button mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold">Sign in to get started <ArrowRight size={14} /></Link>}{error && <p role="alert" className="mt-4 text-xs text-[#ffaaaa]">{error}</p>}</section></main>;
}
