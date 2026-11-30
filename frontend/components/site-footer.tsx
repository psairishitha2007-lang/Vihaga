import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[.08] bg-[#070a15]">
      <div className="section-shell grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div><p className="text-sm font-semibold tracking-[.24em]">VIHAGA</p><p className="mt-3 max-w-xs text-sm leading-6 text-[#929db2]">Extraordinary journeys, made effortless. Find your next horizon with us.</p></div>
        <div><p className="mb-4 text-xs font-semibold uppercase tracking-[.16em] text-white/80">Discover</p><div className="grid gap-3 text-sm text-[#929db2]"><Link href="/destinations">Destinations</Link><Link href="/offers">Travel offers</Link><Link href="/blog">Travel journal</Link></div></div>
        <div><p className="mb-4 text-xs font-semibold uppercase tracking-[.16em] text-white/80">Your journey</p><div className="grid gap-3 text-sm text-[#929db2]"><Link href="/trips">Manage booking</Link><Link href="/track">Flight status</Link><Link href="/contact">Get in touch</Link></div></div>
        <div><p className="mb-4 text-xs font-semibold uppercase tracking-[.16em] text-white/80">A higher standard</p><p className="text-sm leading-6 text-[#929db2]">Thoughtful service, considered comfort, and the freedom to go further.</p></div>
      </div>
      <div className="section-shell flex flex-wrap justify-between gap-2 border-t border-white/[.07] py-5 text-xs text-[#737e91]"><span>© {new Date().getFullYear()} VIHAGA Travel, Inc.</span><span>Fly Beyond Horizons</span></div>
    </footer>
  );
}
