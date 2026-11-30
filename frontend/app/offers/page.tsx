import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const offers = [
  { eyebrow: "A little further for less", title: "Thoughtful fares, further horizons.", copy: "Explore fare options on select routes and make more room for the moments that matter.", image: "photo-1500530855697-b586d89ba3ee" },
  { eyebrow: "Take the scenic route", title: "A change of scene is closer than you think.", copy: "Find a fresh perspective in a city that rewards the curious.", image: "photo-1516483638261-f4dbaf036963" },
  { eyebrow: "Make time for somewhere new", title: "A weekend can change everything.", copy: "Start with a little inspiration and let the next chapter find its way to you.", image: "photo-1518837695005-2083093ee35b" },
];
export const metadata = { title: "Travel offers" };
export default function OffersPage() {
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><section className="section-shell py-14"><p className="text-[10px] uppercase tracking-[.24em] text-[#dfbf58]">A good reason to go</p><h1 className="serif mt-3 text-5xl">A little more journey.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#9aa5bb]">Inspiration for your next horizon. Find a fare that fits, then make the journey your own.</p><div className="mt-9 grid gap-4 lg:grid-cols-3">{offers.map((offer) => <article key={offer.title} className="glass overflow-hidden rounded-2xl"><Image src={`https://images.unsplash.com/${offer.image}?auto=format&fit=crop&w=1000&q=85`} alt={offer.title} loading="lazy" width={1000} height={620} sizes="(max-width: 1024px) 100vw, 33vw" className="h-52 w-full object-cover" /><div className="p-5"><p className="text-[10px] uppercase tracking-[.18em] text-[#e7c660]">{offer.eyebrow}</p><h2 className="serif mt-3 text-2xl leading-tight">{offer.title}</h2><p className="mt-3 text-xs leading-5 text-[#9aa5bb]">{offer.copy}</p><Link href="/#search" className="mt-5 inline-flex items-center gap-2 text-xs text-[#e7c660]">Explore this route <ArrowRight size={13} /></Link></div></article>)}</div><div className="mt-8 rounded-2xl border border-[#d4af37]/20 bg-[#d4af37]/[.04] p-6"><Sparkles size={18} className="text-[#e7c660]" /><p className="serif mt-3 text-2xl">The best fare is the one that takes you somewhere.</p><p className="mt-2 text-xs text-[#9aa5bb]">Browse the live flight search for current availability and pricing.</p></div></section><SiteFooter /></main>;
}
