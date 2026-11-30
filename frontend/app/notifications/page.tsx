"use client";

import { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";
import { useSession } from "@/store/session";

type Notice = { id: string; title: string; body: string; readAt: string | null; createdAt: string };
export default function NotificationsPage() {
  const user = useSession((state) => state.user);
  const [items, setItems] = useState<Notice[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { if (user) api<{ notifications: Notice[] }>("/notifications").then(({ notifications }) => setItems(notifications)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load notifications.")); }, [user]);
  async function markRead(id: string) {
    try { await api(`/notifications/${id}/read`, { method: "PATCH" }); setItems((current) => current.map((item) => item.id === id ? { ...item, readAt: new Date().toISOString() } : item)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to update notification."); }
  }
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><div className="section-shell max-w-[820px] py-12"><p className="text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">A little note</p><h1 className="serif mt-2 text-4xl">Your notifications.</h1><p className="mt-3 text-sm text-[#9aa5bb]">The latest news about your journeys.</p>{!user && <p className="glass mt-7 rounded-xl p-5 text-xs text-white/55">Sign in to see your travel updates.</p>}{error && <p role="alert" className="mt-5 text-xs text-[#ffaaaa]">{error}</p>}{user && !items.length && !error && <div className="glass mt-7 rounded-2xl py-14 text-center"><Bell className="mx-auto text-[#e7c660]" size={20} /><p className="mt-4 text-sm text-white/65">All caught up.</p><p className="mt-2 text-xs text-white/40">Your booking updates will find their way here.</p></div>}<div className="mt-5 grid gap-3">{items.map((item) => <article key={item.id} className={`glass flex gap-4 rounded-xl p-5 ${item.readAt ? "opacity-65" : ""}`}><Bell size={16} className="mt-1 shrink-0 text-[#e7c660]" /><div className="min-w-0 flex-1"><h2 className="text-sm font-medium">{item.title}</h2><p className="mt-1 text-xs leading-5 text-white/55">{item.body}</p><p className="mt-2 text-[10px] text-white/35">{new Date(item.createdAt).toLocaleString()}</p></div>{!item.readAt && <button aria-label={`Mark ${item.title} read`} onClick={() => void markRead(item.id)} className="text-[#e7c660]"><Check size={15} /></button>}</article>)}</div></div></main>;
}
