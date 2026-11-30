"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";
import { useSession } from "@/store/session";

type Profile = { email: string; firstName: string; lastName: string; phone: string | null };
export default function SettingsPage() {
  const sessionUser = useSession((state) => state.user);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (sessionUser) api<{ user: Profile }>("/users/profile").then(({ user }) => setProfile(user)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load your profile."));
  }, [sessionUser]);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); if (!profile) return;
    setBusy(true); setSaved(false); setError("");
    try { const result = await api<{ user: Profile }>("/users/profile", { method: "PATCH", body: JSON.stringify({ firstName: profile.firstName, lastName: profile.lastName, phone: profile.phone || null }) }); setProfile(result.user); setSaved(true); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to save profile changes."); }
    finally { setBusy(false); }
  }
  const inputStyle = "mt-2 w-full rounded-xl border border-white/[.12] bg-[#080b16] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]/60";
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell max-w-[760px] py-12"><p className="text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">A little more personal</p><h1 className="serif mt-2 text-4xl">Your settings.</h1><p className="mt-3 text-sm text-[#9aa5bb]">Keep the details that make a journey yours.</p>{!sessionUser && <p className="glass mt-7 rounded-xl p-5 text-xs text-white/55"><Link href="/auth/login" className="text-[#e7c660]">Sign in</Link> to edit your account.</p>}{error && <p role="alert" className="mt-5 text-xs text-[#ffaaaa]">{error}</p>}{profile && <form onSubmit={submit} className="glass mt-7 grid gap-4 rounded-2xl p-6 sm:grid-cols-2"><label className="text-xs text-white/60">First name<input required maxLength={80} value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} className={inputStyle} /></label><label className="text-xs text-white/60">Last name<input required maxLength={80} value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} className={inputStyle} /></label><label className="text-xs text-white/60 sm:col-span-2">Email address<input readOnly value={profile.email} className={`${inputStyle} cursor-not-allowed text-white/50`} /></label><label className="text-xs text-white/60 sm:col-span-2">Phone number<input type="tel" maxLength={30} value={profile.phone ?? ""} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="Add a number for travel updates" className={inputStyle} /></label><div className="flex items-center gap-3 sm:col-span-2">{saved && <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300"><CheckCircle2 size={13} /> Saved</span>}<button disabled={busy} className="gold-button ml-auto inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold disabled:opacity-50">{busy ? "Saving…" : "Save changes"} <Save size={13} /></button></div></form>}</div></main>;
}
