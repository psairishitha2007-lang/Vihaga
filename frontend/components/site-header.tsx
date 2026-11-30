"use client";

import Link from "next/link";
import { Menu, PlaneTakeoff, X } from "lucide-react";
import { useState } from "react";

const links = [
  ["Explore", "/destinations"],
  ["Offers", "/offers"],
  ["My trips", "/trips"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="absolute inset-x-0 top-0 z-30 border-b border-white/[.08]">
      <div className="section-shell flex h-[82px] items-center justify-between">
        <Link href="/" aria-label="VIHAGA home" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl border border-[#d4af37]/40 bg-[#d4af37]/[.09] text-[#e7c660]">
            <PlaneTakeoff size={19} strokeWidth={1.6} />
          </span>
          <span className="text-[17px] font-semibold tracking-[.23em]">VIHAGA</span>
        </Link>
        <nav className="hidden items-center gap-9 text-[13px] text-white/75 md:flex" aria-label="Main navigation">
          {links.map(([label, href]) => <Link className="transition hover:text-[#e7c660]" key={label} href={href}>{label}</Link>)}
        </nav>
        <div className="hidden items-center gap-5 md:flex">
          <Link className="text-[13px] text-white/75 transition hover:text-white" href="/auth/login">Sign in</Link>
          <Link className="gold-button rounded-full px-5 py-2.5 text-[12px] font-semibold" href="/auth/register">Join VIHAGA</Link>
        </div>
        <button className="grid size-10 place-items-center text-white md:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      {open && <nav className="glass absolute inset-x-0 top-[81px] grid gap-1 border-x-0 p-4 md:hidden" aria-label="Mobile navigation">
        {[...links, ["Sign in", "/auth/login"], ["Join VIHAGA", "/auth/register"]].map(([label, href]) => <Link key={label} className="rounded-lg px-3 py-3 text-sm text-white/80 hover:bg-white/5" onClick={() => setOpen(false)} href={href}>{label}</Link>)}
      </nav>}
    </header>
  );
}
