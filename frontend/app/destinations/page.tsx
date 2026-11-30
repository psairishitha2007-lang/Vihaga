import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Compass } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const places = [
  ["Kyoto", "Japan", "A quieter kind of discovery", "photo-1493976040374-85c8e12f0c0e", "$840"],
  ["Amalfi Coast", "Italy", "The long way around", "photo-1533105079780-92b9be482077", "$1,120"],
  ["Marrakech", "Morocco", "A world in warm color", "photo-1539020140153-e479b8c22e70", "$690"],
  ["Maldives", "Indian Ocean", "Make room for stillness", "photo-1514282401047-d79a71a590e8", "$1,460"],
  ["Singapore", "Singapore", "A city in its own rhythm", "photo-1525625293386-3f8f99389edd", "$920"],
  ["Lisbon", "Portugal", "Somewhere between old and new", "photo-1555881400-74d7acaacd8b", "$770"],
];
export const metadata = { title: "Destinations" };
export default function DestinationsPage() {
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><section className="section-shell py-14"><div className="max-w-2xl"><p className="text-[10px] uppercase tracking-[.24em] text-[#dfbf58]">The world, a little closer</p><h1 className="serif mt-3 text-5xl leading-tight">Find a place that feels like yours.</h1><p className="mt-4 text-sm leading-6 text-[#9aa5bb]">Thoughtful ideas, beautiful places, and a little nudge toward somewhere new.</p></div><div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{places.map(([city, country, note, image, price]) => <article key={city} className="destination-card group relative h-[340px] overflow-hidden rounded-2xl border border-white/10"><Image loading="lazy" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" src={`https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=85`} alt={`${city}, ${country}`} className="absolute inset-0 -z-10 object-cover" /><div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#050816] via-[#050816]/10 to-transparent" /><div className="absolute bottom-0 w-full p-5"><p className="text-[10px] uppercase tracking-[.17em] text-white/65">{country} · {note}</p><h2 className="serif mt-2 text-3xl">{city}</h2><div className="mt-4 flex items-center justify-between border-t border-white/20 pt-3"><span className="text-xs text-white/65">Flights from <strong className="ml-1 text-white">{price}</strong></span><Link href="/#search" className="flex items-center gap-1 text-xs text-[#ecd27d]">Explore <ArrowUpRight size={14} /></Link></div></div></article>)}</div><div className="mt-8 flex justify-center"><Link href="/#search" className="gold-button inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold"><Compass size={14} />Find your flight</Link></div></section><SiteFooter /></main>;
}
