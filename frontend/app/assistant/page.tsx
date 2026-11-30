"use client";

import { useState } from "react";
import { ArrowUp, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";

type Message = { role: "user" | "assistant"; text: string };
export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", text: "Hello. Tell me where you’re dreaming of going, when you’d like to travel, and what makes a journey feel special to you." }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sessionId] = useState(() => crypto.randomUUID());
  async function send(event: React.FormEvent) {
    event.preventDefault(); const message = text.trim();
    if (!message || busy) return;
    setMessages((current) => [...current, { role: "user", text: message }]); setText(""); setBusy(true); setError("");
    try { const result = await api<{ reply: string }>("/chat", { method: "POST", body: JSON.stringify({ message, sessionId }) }); setMessages((current) => [...current, { role: "assistant", text: result.reply }]); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The travel assistant is unavailable."); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell max-w-[780px] py-12"><span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[.2em] text-[#e7c660]"><Sparkles size={13} /> Your VIHAGA travel muse</span><h1 className="serif mt-3 text-4xl">Somewhere in mind?</h1><p className="mt-3 text-sm text-[#9aa5bb]">A thoughtful starting point for your next journey.</p><div aria-live="polite" className="glass mt-7 min-h-[360px] space-y-3 rounded-2xl p-5 sm:p-7">{messages.map((message, index) => <p key={`${message.role}-${index}`} className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "assistant" ? "bg-white/[.05] text-white/75" : "ml-auto bg-[#d4af37]/15 text-[#f3e7ba]"}`}>{message.text}</p>)}{busy && <p className="text-xs text-white/40">Gathering a little inspiration…</p>}{error && <p role="alert" className="text-xs text-[#ffaaaa]">{error}</p>}</div><form onSubmit={send} className="glass mt-3 flex items-center gap-3 rounded-2xl p-3"><label htmlFor="travel-prompt" className="sr-only">Your travel idea</label><input id="travel-prompt" value={text} onChange={(e) => setText(e.target.value)} placeholder="A week in Japan, under $2,000…" maxLength={2000} className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-white/30" /><button aria-label="Send message" disabled={busy || !text.trim()} className="gold-button grid size-11 shrink-0 place-items-center rounded-xl disabled:opacity-45"><ArrowUp size={17} /></button></form><p className="mt-3 text-[10px] leading-5 text-white/35">Suggestions are a starting point. Flight prices and availability are confirmed in search results.</p></div></main>;
}
