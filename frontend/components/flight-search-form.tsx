"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CalendarDays, ChevronDown, MapPin, Search, Users } from "lucide-react";

const airports = [
  ["JFK", "New York · John F. Kennedy"],
  ["LHR", "London · Heathrow"],
  ["DXB", "Dubai · International"],
  ["SIN", "Singapore · Changi"],
  ["CDG", "Paris · Charles de Gaulle"],
  ["HND", "Tokyo · Haneda"],
  ["BOM", "Mumbai · Chhatrapati Shivaji"],
  ["MLE", "Malé · Velana International"],
];

export function FlightSearchForm() {
  const router = useRouter();
  const [trip, setTrip] = useState("Round trip");
  const [from, setFrom] = useState("JFK");
  const [to, setTo] = useState("LHR");
  const [depart, setDepart] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [travelers, setTravelers] = useState(1);
  const [cabin, setCabin] = useState("Business");
  const [error, setError] = useState("");

  function searchFlights(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (from === to) {
      setError("Choose two different airports for your journey.");
      return;
    }
    if (!depart) {
      setError("Please choose a departure date to see available flights.");
      return;
    }
    const query = new URLSearchParams({ from, to, depart, travelers: String(travelers), cabin, trip });
    if (trip === "Round trip" && returnDate) query.set("return", returnDate);
    setError("");
    router.push(`/search?${query.toString()}`);
  }

  return (
    <form onSubmit={searchFlights} className="glass rounded-[22px] p-4 shadow-[0_24px_80px_rgba(0,0,0,.4)] sm:p-5">
      <div className="mb-4 flex flex-wrap gap-2 border-b border-white/[.08] pb-4">
        {["Round trip", "One way", "Multi-city"].map((item) => <button key={item} type="button" onClick={() => setTrip(item)} className={`rounded-full px-4 py-2 text-xs transition ${trip === item ? "bg-[#d4af37]/15 text-[#ecd27d]" : "text-white/55 hover:text-white"}`}>{item}</button>)}
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.1fr_1.1fr_1fr_1fr_.85fr_1fr]">
        <label className="relative block rounded-xl border border-white/[.09] bg-white/[.035] px-3.5 py-3">
          <span className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-[.12em] text-[#9aa5bb]"><MapPin size={12} />From</span>
          <select aria-label="Departure airport" value={from} onChange={(e) => setFrom(e.target.value)} className="field cursor-pointer text-sm font-medium">{airports.map(([code, name]) => <option value={code} key={code}>{name}</option>)}</select>
        </label>
        <label className="relative block rounded-xl border border-white/[.09] bg-white/[.035] px-3.5 py-3">
          <span className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-[.12em] text-[#9aa5bb]"><MapPin size={12} />To</span>
          <select aria-label="Arrival airport" value={to} onChange={(e) => setTo(e.target.value)} className="field cursor-pointer text-sm font-medium">{airports.map(([code, name]) => <option value={code} key={code}>{name}</option>)}</select>
        </label>
        <label className="block rounded-xl border border-white/[.09] bg-white/[.035] px-3.5 py-3">
          <span className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-[.12em] text-[#9aa5bb]"><CalendarDays size={12} />Departure</span>
          <input required aria-label="Departure date" type="date" min={new Date().toISOString().slice(0, 10)} value={depart} onChange={(e) => setDepart(e.target.value)} className="field text-sm [color-scheme:dark]" />
        </label>
        <label className={`block rounded-xl border border-white/[.09] bg-white/[.035] px-3.5 py-3 ${trip !== "Round trip" ? "opacity-45" : ""}`}>
          <span className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-[.12em] text-[#9aa5bb]"><CalendarDays size={12} />Return</span>
          <input aria-label="Return date" disabled={trip !== "Round trip"} type="date" min={depart || new Date().toISOString().slice(0, 10)} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className="field text-sm [color-scheme:dark] disabled:cursor-not-allowed" />
        </label>
        <label className="block rounded-xl border border-white/[.09] bg-white/[.035] px-3.5 py-3">
          <span className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-[.12em] text-[#9aa5bb]"><Users size={12} />Travelers</span>
          <select aria-label="Number of travelers" value={travelers} onChange={(e) => setTravelers(Number(e.target.value))} className="field cursor-pointer text-sm">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} {n === 1 ? "traveler" : "travelers"}</option>)}</select>
        </label>
        <label className="block rounded-xl border border-white/[.09] bg-white/[.035] px-3.5 py-3">
          <span className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-[.12em] text-[#9aa5bb]"><ChevronDown size={12} />Cabin</span>
          <select aria-label="Cabin class" value={cabin} onChange={(e) => setCabin(e.target.value)} className="field cursor-pointer text-sm">{["Economy", "Premium economy", "Business", "First"].map((c) => <option key={c}>{c}</option>)}</select>
        </label>
      </div>
      {error && <p role="alert" className="mt-3 text-xs text-[#ff8585]">{error}</p>}
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs text-white/45">Curated fares from 450+ airlines, all in one place.</p>
        <button type="submit" className="gold-button inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold"><Search size={16} /> Search flights <ArrowRight size={15} /></button>
      </div>
    </form>
  );
}
