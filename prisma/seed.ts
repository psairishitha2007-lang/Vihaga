import { CabinClass, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const airports = [
  { iataCode: "JFK", name: "John F. Kennedy International Airport", city: "New York", country: "United States", latitude: 40.6413, longitude: -73.7781 },
  { iataCode: "LHR", name: "Heathrow Airport", city: "London", country: "United Kingdom", latitude: 51.47, longitude: -0.4543 },
  { iataCode: "DXB", name: "Dubai International Airport", city: "Dubai", country: "United Arab Emirates", latitude: 25.2532, longitude: 55.3657 },
  { iataCode: "SIN", name: "Singapore Changi Airport", city: "Singapore", country: "Singapore", latitude: 1.3644, longitude: 103.9915 },
  { iataCode: "BOM", name: "Chhatrapati Shivaji Maharaj International Airport", city: "Mumbai", country: "India", latitude: 19.0896, longitude: 72.8656 },
];

async function main() {
  const airportIds = new Map<string, string>();
  for (const airport of airports) {
    const saved = await prisma.airport.upsert({ where: { iataCode: airport.iataCode }, create: airport, update: airport });
    airportIds.set(saved.iataCode, saved.id);
  }
  const airlines = [
    { iataCode: "VH", name: "VIHAGA Airways" },
    { iataCode: "EK", name: "Emirates" },
    { iataCode: "QR", name: "Qatar Airways" },
    { iataCode: "SQ", name: "Singapore Airlines" },
  ];
  const airlineIds = new Map<string, string>();
  for (const airline of airlines) {
    const saved = await prisma.airline.upsert({ where: { iataCode: airline.iataCode }, create: airline, update: { name: airline.name } });
    airlineIds.set(saved.iataCode, saved.id);
  }
  const aircraft = await prisma.aircraft.upsert({
    where: { code: "A350-900" },
    create: { code: "A350-900", model: "Airbus A350-900", manufacturer: "Airbus", seatCount: 24 },
    update: { model: "Airbus A350-900", manufacturer: "Airbus", seatCount: 24 },
  });
  const routes = [
    { airline: "VH", flightNumber: "VH101", from: "JFK", to: "LHR", hours: 7, minutes: 5, economy: 64000, business: 224000 },
    { airline: "EK", flightNumber: "EK202", from: "JFK", to: "DXB", hours: 12, minutes: 15, economy: 89000, business: 312000 },
    { airline: "QR", flightNumber: "QR704", from: "JFK", to: "LHR", hours: 7, minutes: 20, economy: 71000, business: 248000 },
    { airline: "SQ", flightNumber: "SQ321", from: "SIN", to: "LHR", hours: 13, minutes: 45, economy: 83000, business: 296000 },
    { airline: "VH", flightNumber: "VH220", from: "BOM", to: "DXB", hours: 3, minutes: 10, economy: 24000, business: 98000 },
    { airline: "EK", flightNumber: "EK500", from: "BOM", to: "DXB", hours: 3, minutes: 5, economy: 28000, business: 112000 },
    { airline: "VH", flightNumber: "VH310", from: "LHR", to: "DXB", hours: 6, minutes: 55, economy: 39000, business: 146000 },
  ];
  const now = new Date();
  for (let day = 1; day <= 30; day++) {
    for (const route of routes) {
      const departureAt = new Date(now);
      departureAt.setUTCDate(now.getUTCDate() + day);
      departureAt.setUTCHours(8 + (day % 9), (day * 7) % 60, 0, 0);
      const arrivalAt = new Date(departureAt.getTime() + (route.hours * 60 + route.minutes) * 60_000);
      const flight = await prisma.flight.upsert({
        where: { airlineId_flightNumber_departureAt: { airlineId: airlineIds.get(route.airline)!, flightNumber: route.flightNumber, departureAt } },
        create: {
          flightNumber: route.flightNumber,
          airlineId: airlineIds.get(route.airline)!,
          aircraftId: aircraft.id,
          departureAirportId: airportIds.get(route.from)!,
          arrivalAirportId: airportIds.get(route.to)!,
          departureAt,
          arrivalAt,
          durationMinutes: route.hours * 60 + route.minutes,
          economyPrice: route.economy,
          businessPrice: route.business,
          firstPrice: Math.round(route.business * 1.8),
          currency: "USD",
        },
        update: {},
      });
      const seatRows = Array.from({ length: 24 }, (_, seatIndex) => {
        const row = Math.floor(seatIndex / 6) + 1;
        const column = ["A", "B", "C", "D", "E", "F"][seatIndex % 6]!;
        return {
          aircraftId: aircraft.id,
          flightId: flight.id,
          seatNumber: `${row}${column}`,
          cabinClass: row === 1 ? CabinClass.BUSINESS : CabinClass.ECONOMY,
          extraPrice: row === 1 ? 18000 : 0,
        };
      });
      await prisma.seat.createMany({ data: seatRows, skipDuplicates: true });
    }
  }
  console.info("Seeded 5 airports, 4 airlines, and 210 upcoming flights.");
}

main()
  .catch((error: unknown) => { console.error("Database seed failed", error); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
