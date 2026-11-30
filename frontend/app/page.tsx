"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, ChevronRight, CircleHelp, Compass, Globe2, Headphones, Heart, LockKeyhole, Plane, Sparkles, Star } from "lucide-react";
import { useState } from "react";
import { FlightSearchForm } from "@/components/flight-search-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { api } from "@/lib/api";

const destinations = [
  { city: "Kyoto", country: "Japan", price: "$840", image: "photo-1493976040374-85c8e12f0c0e", tag: "Culture & calm" },
  { city: "Amalfi Coast", country: "Italy", price: "$1,120", image: "photo-1533105079780-92b9be482077", tag: "Coastal escape" },
  { city: "Marrakech", country: "Morocco", price: "$690", image: "photo-1539020140153-e479b8c22e70", tag: "A world apart" },
  { city: "Maldives", country: "Indian Ocean", price: "$1,460", image: "photo-1514282401047-d79a71a590e8", tag: "Island retreat" },
];
const features = [
  { icon: BadgeCheck, title: "Fares worth finding", copy: "Thoughtfully compared fares, so the best of travel feels within reach." },
  { icon: LockKeyhole, title: "Peace of mind, built in", copy: "Your details and every booking are protected at every step." },
  { icon: Headphones, title: "Here when you need us", copy: "A real, thoughtful travel team is only ever a message away." },
  { icon: Globe2, title: "More world, more wonder", copy: "One considered way to discover 180+ countries and their stories." },
];
const airlines = ["Emirates", "Qatar Airways", "Singapore Airlines", "Lufthansa", "British Airways"];

function SectionHeading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  return <div className="mb-9 max-w-2xl"><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.25em] text-[#dfbf58]">{eyebrow}</p><h2 className="serif text-3xl leading-tight tracking-[-.025em] sm:text-[42px]">{title}</h2><p className="mt-3 max-w-xl text-sm leading-6 text-[#9aa5bb]">{copy}</p></div>;
}

export default function Home() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [newsletterError, setNewsletterError] = useState("");
  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubscribing(true);
    setNewsletterError("");
    try {
      await api("/newsletter", { method: "POST", body: JSON.stringify({ email }) });
      setSubscribed(true);
    } catch (reason) {
      setNewsletterError(reason instanceof Error ? reason.message : "Unable to subscribe right now.");
    } finally {
      setSubscribing(false);
    }
  }
  return (
    <main>
      <section className="hero-image hero-glow relative min-h-[820px] overflow-hidden pt-[82px]">
        <div className="pointer-events-none absolute inset-0 opacity-80" aria-hidden="true">
          <div className="star absolute left-[14%] top-[23%] size-1 rounded-full bg-[#eed78b]" />
          <div className="star absolute left-[54%] top-[18%] size-1 rounded-full bg-white" style={{ animationDelay: "1s" }} />
          <div className="star absolute left-[78%] top-[33%] size-1 rounded-full bg-[#eed78b]" style={{ animationDelay: "2s" }} />
          <div className="absolute right-[8%] top-[26%] hidden h-64 w-64 rounded-full border border-white/[.07] md:block" />
          <div className="absolute right-[12%] top-[31%] hidden h-48 w-48 rounded-full border border-white/[.06] md:block" />
          <svg className="absolute right-[9%] top-[31%] hidden h-[350px] w-[650px] overflow-visible md:block" viewBox="0 0 650 350" fill="none">
            <path d="M25 260 C155 85 275 325 408 146 S555 60 625 96" stroke="#E4C45C" strokeOpacity=".44" strokeWidth="1.3" className="route-line" />
            <circle cx="25" cy="260" r="3" fill="#E4C45C" /><circle cx="625" cy="96" r="3" fill="#E4C45C" />
          </svg>
          <Plane className="floating-plane absolute right-[25%] top-[43%] hidden -rotate-[12deg] text-[#e9d184] drop-shadow-[0_0_22px_rgba(212,175,55,.6)] md:block" size={30} strokeWidth={1.2} />
        </div>
        <SiteHeader />
        <div className="section-shell relative z-10 grid min-h-[650px] content-center pb-10 pt-16 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease: "easeOut" }} className="max-w-[640px] pb-10 lg:pb-24">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/25 bg-[#d4af37]/[.07] px-3.5 py-2 text-[10px] uppercase tracking-[.17em] text-[#e8d18c]"><Sparkles size={13} /> A more considered way to fly</div>
            <p className="mb-3 text-xs font-medium uppercase tracking-[.3em] text-white/55">VIHAGA · Fly beyond horizons</p>
            <h1 className="serif max-w-[650px] text-[54px] leading-[1.02] tracking-[-.045em] sm:text-[72px] lg:text-[82px]">The world,<br /><span className="bg-gradient-to-r from-[#ecd982] via-[#d4af37] to-[#f7e9ae] bg-clip-text text-transparent">beautifully</span> within reach.</h1>
            <p className="mt-6 max-w-[450px] text-[15px] leading-7 text-white/65">Discover premium travel experiences designed for explorers, business travelers, and dreamers around the globe.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#search" className="gold-button inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">Find your flight <ArrowRight size={16} /></a>
              <Link href="/destinations" className="soft-button inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-white/90">Explore places <Compass size={15} /></Link>
            </div>
            <div className="mt-10 flex items-center gap-4 text-xs text-white/55"><div className="flex -space-x-2">{["photo-1534528741775-53994a69daeb","photo-1500648767791-00dcc994a43e","photo-1531123897727-8f129e1688ce"].map((id) => <Image key={id} src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=64&h=64&q=80`} alt="" width={64} height={64} className="size-8 rounded-full border-2 border-[#101421] object-cover" />)}</div><span><span className="text-white">4.9/5</span> · Loved by travelers in 80+ countries</span></div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .9, delay: .15 }} className="relative hidden min-h-[470px] lg:block">
            <div className="glass absolute right-0 top-[21%] w-[240px] rounded-2xl p-4 shadow-2xl">
              <div className="flex items-center justify-between"><span className="text-[10px] uppercase tracking-[.16em] text-white/45">Your next journey</span><span className="rounded-full bg-emerald-400/10 px-2 py-1 text-[9px] text-emerald-300">Curated</span></div>
              <div className="my-4 flex items-center justify-between"><div><p className="text-lg font-medium">JFK</p><p className="mt-1 text-[10px] text-white/45">New York</p></div><div className="flex flex-col items-center text-[#e4c45c]"><span className="text-[9px] text-white/45">7h 05m</span><div className="my-1 h-px w-14 bg-[#d4af37]/60" /><Plane size={13} /></div><div className="text-right"><p className="text-lg font-medium">LHR</p><p className="mt-1 text-[10px] text-white/45">London</p></div></div>
              <div className="flex items-center justify-between border-t border-white/[.08] pt-3"><span className="text-[10px] text-white/45">Business · nonstop</span><span className="text-sm font-semibold text-[#ecd27d]">from $1,840</span></div>
            </div>
            <div className="glass absolute bottom-[14%] left-[5%] flex items-center gap-3 rounded-xl px-4 py-3">
              <span className="grid size-9 place-items-center rounded-full bg-emerald-400/10 text-emerald-300"><Globe2 size={17} /></span><span><span className="block text-xs font-medium">A little more personal</span><span className="mt-1 block text-[10px] text-white/45">Journeys made around you</span></span>
            </div>
          </motion.div>
          <div id="search" className="z-20 -mb-24 lg:col-span-2 lg:-mt-[75px] lg:-mb-[93px]"><FlightSearchForm /></div>
        </div>
        <a href="#destinations" className="absolute bottom-28 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[9px] uppercase tracking-[.2em] text-white/40 lg:flex">Discover more <ArrowDown size={13} /></a>
      </section>

      <section id="destinations" className="section-shell pt-36 pb-24 md:pt-40">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SectionHeading eyebrow="Somewhere wonderful" title="Places that stay with you." copy="From far-flung coastlines to cities that never quite leave you, find a journey that feels like yours." />
          <Link href="/destinations" className="mb-10 inline-flex items-center gap-2 text-xs text-[#e6c45b] hover:text-white">Explore all destinations <ArrowRight size={14} /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map((d, i) => <motion.article key={d.city} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ delay: i * .08 }} className="destination-card group relative h-[330px] overflow-hidden rounded-[18px] border border-white/[.1]">
            <Image src={`https://images.unsplash.com/${d.image}?auto=format&fit=crop&w=900&q=85`} alt={`${d.city}, ${d.country}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="absolute inset-0 -z-10 object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#060914] via-[#060914]/5 to-black/10" />
            <div className="absolute right-4 top-4 rounded-full border border-white/20 bg-black/25 px-3 py-1.5 text-[10px] text-white/80 backdrop-blur-md">{d.tag}</div>
            <button type="button" aria-label={`Add ${d.city} to wishlist`} className="absolute left-4 top-4 grid size-8 place-items-center rounded-full border border-white/20 bg-black/25 text-white/80 backdrop-blur-md transition hover:text-[#efcf63]"><Heart size={14} /></button>
            <div className="absolute inset-x-0 bottom-0 p-5"><div className="mb-2 flex items-end justify-between"><div><p className="text-[10px] uppercase tracking-[.15em] text-white/65">{d.country}</p><h3 className="serif mt-1 text-[25px]">{d.city}</h3></div><p className="text-right text-[10px] text-white/60">from <span className="block text-sm font-semibold text-white">{d.price}</span></p></div><Link href="/#search" className="mt-3 flex items-center justify-between border-t border-white/20 pt-3 text-[11px] text-white/80">Discover this escape <ArrowUpRight size={14} className="text-[#e7c660]" /></Link></div>
          </motion.article>)}
        </div>
      </section>

      <section className="border-y border-white/[.06] bg-[#090d1a] py-20">
        <div className="section-shell">
          <SectionHeading eyebrow="A better way to journey" title="Little details. A world of difference." copy="The best journeys feel effortless. We take care of the details, so you can be present for the moments that matter." />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{features.map(({ icon: Icon, title, copy }, i) => <motion.article key={title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .07 }} className="rounded-2xl border border-white/[.08] bg-white/[.025] p-5 transition hover:border-[#d4af37]/30 hover:bg-white/[.04]"><span className="mb-7 grid size-10 place-items-center rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/[.07] text-[#e6c45b]"><Icon size={18} strokeWidth={1.6} /></span><h3 className="text-sm font-semibold">{title}</h3><p className="mt-2 text-xs leading-5 text-[#929db2]">{copy}</p></motion.article>)}</div>
        </div>
      </section>

      <section className="section-shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-5"><SectionHeading eyebrow="A world of possibility" title="The names you know. The service you deserve." copy="We bring the world’s leading airlines together, with the considered touches that make the difference." /><Link href="/search" className="mb-10 inline-flex items-center gap-2 text-xs text-[#e6c45b]">Find your airline <ChevronRight size={14} /></Link></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{airlines.map((airline) => <div key={airline} className="glass flex min-h-[82px] items-center justify-center rounded-xl px-4 text-center text-xs tracking-wide text-white/75 transition hover:border-[#d4af37]/35 hover:text-white">{airline}</div>)}</div>
      </section>

      <section className="section-shell pb-20">
        <div className="relative overflow-hidden rounded-[26px] border border-[#d4af37]/20 bg-[radial-gradient(ellipse_at_80%_10%,rgba(59,95,160,.28),transparent_38%),linear-gradient(125deg,#111526,#0a0e1a_70%)] px-7 py-9 sm:px-12 sm:py-12">
          <div className="absolute -right-10 -top-20 size-64 rounded-full border border-[#e4c45c]/10" /><div className="absolute -right-1 -top-11 size-44 rounded-full border border-[#e4c45c]/10" />
          <div className="relative max-w-[650px]"><span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/25 bg-[#d4af37]/[.08] px-3 py-1.5 text-[10px] text-[#e7cb71]"><Sparkles size={12} /> Your own travel muse</span><h2 className="serif text-3xl sm:text-[40px]">A little inspiration goes a long way.</h2><p className="mt-3 max-w-lg text-sm leading-6 text-[#a3aec2]">Tell us how you like to travel. We’ll find the places, routes, and little-known fares that feel made for you.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/assistant" className="gold-button inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold">Find my next escape <Sparkles size={14} /></Link><span className="flex items-center gap-1.5 text-xs text-white/45"><CircleHelp size={13} /> No prompt too far-fetched</span></div></div>
        </div>
      </section>

      <section className="border-y border-white/[.06] bg-[#090d1a] py-16">
        <div className="section-shell grid gap-10 md:grid-cols-[.9fr_1.1fr] md:items-center">
          <div><p className="mb-3 text-[10px] uppercase tracking-[.25em] text-[#dfbf58]">A note from our travelers</p><h2 className="serif text-3xl sm:text-[38px]">The journey is the story.</h2><p className="mt-3 text-sm text-[#9aa5bb]">A few words from people who found their way a little further.</p></div>
          <div className="glass rounded-2xl p-6 sm:p-8"><div className="mb-4 flex gap-1 text-[#e4c45c]">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={13} fill="currentColor" />)}</div><blockquote className="serif text-xl leading-8 text-white/90">“It wasn’t just the flight. Every little detail felt considered, and for the first time, travel felt like part of the holiday.”</blockquote><div className="mt-6 flex items-center gap-3"><div className="grid size-10 place-items-center rounded-full bg-[#d4af37]/15 text-xs font-semibold text-[#eed98d]">AM</div><div><p className="text-xs font-medium">Amelia M.</p><p className="mt-1 text-[10px] text-white/45">New York · Traveled to Kyoto</p></div><span className="ml-auto text-[10px] text-white/40">Verified traveler</span></div></div>
        </div>
      </section>

      <section className="section-shell py-16">
        <div className="flex flex-col justify-between gap-6 rounded-[20px] border border-white/[.09] bg-white/[.025] p-6 sm:flex-row sm:items-center sm:p-8">
          <div><p className="text-[10px] uppercase tracking-[.22em] text-[#dfbf58]">A little inspiration, delivered</p><h2 className="serif mt-2 text-2xl">Good things travel.</h2><p className="mt-2 text-xs text-[#9aa5bb]">The occasional fare, story, and reason to go.</p></div>
          <form onSubmit={subscribe} className="flex w-full max-w-[440px] gap-2">
            <label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" required type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-white/[.12] bg-[#050816]/70 px-4 py-3 text-xs outline-none transition focus:border-[#d4af37]/60" /><button disabled={subscribed || subscribing} className="gold-button rounded-xl px-5 py-3 text-xs font-semibold disabled:opacity-60" type="submit">{subscribed ? "You're on the list" : subscribing ? "Joining…" : "Count me in"}</button>
          </form>
          {newsletterError && <p role="alert" className="text-xs text-[#ffaaaa]">{newsletterError}</p>}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
