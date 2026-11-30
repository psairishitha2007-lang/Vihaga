import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const stories = [
  { category: "The long way around", title: "A quieter side of Kyoto, in the early morning", excerpt: "Before the city wakes, walk beside the canal and find a little stillness among the old wooden lanes.", image: "photo-1493976040374-85c8e12f0c0e", time: "6 min read" },
  { category: "Notes from the coast", title: "The villages that make the Amalfi Coast feel like home", excerpt: "A slower guide to the coastline: local kitchens, small harbors, and afternoons with nowhere to be.", image: "photo-1533105079780-92b9be482077", time: "8 min read" },
  { category: "A different perspective", title: "Finding the good light in Marrakech", excerpt: "From first tea to the last call to prayer, a city that teaches you to notice the small things.", image: "photo-1539020140153-e479b8c22e70", time: "5 min read" },
];
export const metadata = { title: "The travel journal" };
export default function BlogPage() {
  return <main className="min-h-screen bg-[#050816]"><div className="relative h-[82px] bg-[#080b17]"><SiteHeader /></div><section className="section-shell py-14"><p className="text-[10px] uppercase tracking-[.24em] text-[#dfbf58]">The VIHAGA journal</p><h1 className="serif mt-3 text-5xl">Stories for the way there.</h1><p className="mt-4 max-w-xl text-sm leading-6 text-[#9aa5bb]">A collection of small discoveries, thoughtful itineraries, and reasons to take the long way around.</p><div className="mt-10 grid gap-5 md:grid-cols-3">{stories.map((story) => <article key={story.title} className="glass overflow-hidden rounded-2xl"><Image loading="lazy" src={`https://images.unsplash.com/${story.image}?auto=format&fit=crop&w=1000&q=85`} alt={story.title} width={1000} height={620} sizes="(max-width: 768px) 100vw, 33vw" className="h-56 w-full object-cover" /><div className="p-5"><p className="text-[10px] uppercase tracking-[.17em] text-[#e7c660]">{story.category}</p><h2 className="serif mt-3 text-2xl leading-tight">{story.title}</h2><p className="mt-3 text-xs leading-5 text-[#9aa5bb]">{story.excerpt}</p><div className="mt-5 flex items-center justify-between border-t border-white/[.08] pt-4 text-[10px] text-white/40"><span className="flex items-center gap-1"><Clock3 size={12} />{story.time}</span><Link href="/destinations" aria-label="Explore destinations" className="text-[#e7c660]"><ArrowUpRight size={15} /></Link></div></div></article>)}</div></section><SiteFooter /></main>;
}
