"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";

export default function ContactPage() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true); setError("");
    try {
      await api("/contact", { method: "POST", body: JSON.stringify(Object.fromEntries(form.entries())) });
      setSent(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "We couldn’t send your message."); }
    finally { setBusy(false); }
  }
  const inputStyle = "mt-2 w-full rounded-xl border border-white/[.12] bg-[#080b16] px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#d4af37]/60";
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell grid gap-9 py-14 md:grid-cols-[.8fr_1.2fr]"><div><p className="text-[10px] uppercase tracking-[.24em] text-[#dfbf58]">We’re listening</p><h1 className="serif mt-3 text-5xl">Let’s talk travel.</h1><p className="mt-4 text-sm leading-6 text-[#9aa5bb]">Questions about a journey or need a hand planning? Leave us a note and our travel team will follow up.</p><div className="mt-7 rounded-2xl border border-white/[.08] bg-white/[.025] p-5"><p className="text-xs text-white/65">A note for urgent help</p><p className="mt-2 text-xs leading-5 text-white/40">For immediate booking support, include your booking reference so our team can find your journey.</p></div></div><div className="glass rounded-2xl p-6 sm:p-8">{sent ? <div className="py-12 text-center"><CheckCircle2 className="mx-auto text-emerald-300" size={30} /><h2 className="serif mt-4 text-2xl">Your message is with us.</h2><p className="mt-2 text-sm text-white/50">Thank you. Our team will be in touch.</p></div> : <form onSubmit={submit} className="grid gap-4"><label className="text-xs text-white/60">Your name<input required name="name" autoComplete="name" maxLength={120} className={inputStyle} /></label><label className="text-xs text-white/60">Email address<input required type="email" name="email" autoComplete="email" className={inputStyle} /></label><label className="text-xs text-white/60">Subject<input required name="subject" minLength={3} maxLength={160} className={inputStyle} /></label><label className="text-xs text-white/60">How can we help?<textarea required name="message" minLength={10} maxLength={5000} rows={5} className={inputStyle} /></label>{error && <p role="alert" className="text-xs text-[#ffaaaa]">{error}</p>}<button disabled={busy} className="gold-button inline-flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold disabled:opacity-60">{busy ? "Sending…" : "Send your note"} <ArrowRight size={14} /></button></form>}</div></div></main>;
}
