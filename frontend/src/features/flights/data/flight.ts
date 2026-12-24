import type { Carrier, DepartureWindow, FareDay, Filters, Flight, Seat ,Place } from "../types/types";

export const defaultFrom = { code: "BOM", name: "Mumbai, Chhatrapati Shivaji Intl" };
export const defaultTo = { code: "LHR", name: "London Heathrow Terminal" };

export const carriers: Carrier[] = [
  { id: "ek", name: "Emirates First", from: 245000 },
  { id: "sq", name: "Singapore Airlines Suites", from: 288000 },
  { id: "ba", name: "British Airways Club First", from: 215000 },
  { id: "ai", name: "Air India Maharaja Suite", from: 210000 },
];

export const defaultFilters: Filters = {
  direct: true,
  oneStop: true,
  carriers: ["ek", "sq", "ba"],
  windows: [],
};

export const flights: Flight[] = [
  {
    id: "ek501",
    carrierId: "ek",
    logo: "EK",
    airline: "Emirates",
    flightNo: "EK 501",
    aircraft: "Airbus A380-800 • Sovereign Tier Certified",
    depart: "04:30",
    arrive: "09:15",
    departAirport: "BOM (T2)",
    arriveAirport: "LHR (T3)",
    duration: "9h 45m",
    minutes: 585,
    stops: 0,
    route: "Shower Spa & SkyLounge",
    highlights: ["Private Suite", "Chauffeur Drive", "Bvlgari Amenity Kit", "Zero Cancellation Fee"],
    price: 245000,
    miles: "+12,250 Sovereign Miles credited",
    rating: 4.9,
    badge: "Premier Suite Choice",
    suite: {
      model: "A380",
      title: "Emirates Private Suite",
      details: '82" Lie-Flat Bed • Bowers & Wilkins Audio • 32" HD Cinema Display',
    },
  },
  {
    id: "sq421",
    carrierId: "sq",
    logo: "SQ",
    airline: "Singapore Airlines",
    flightNo: "SQ 421",
    aircraft: "Airbus A350-900 / Double Suite Capable",
    depart: "07:15",
    arrive: "14:00",
    departAirport: "BOM (T2)",
    arriveAirport: "LHR (T2)",
    duration: "11h 45m",
    minutes: 705,
    stops: 1,
    route: "1h 30m layover at SilverKris Lounge",
    highlights: ["Double Suite", "Book the Cook"],
    price: 288500,
    miles: "All Sovereign taxes included",
    rating: 4.8,
    tag: "1 Stop • SIN",
    suite: {
      model: "A350",
      title: "Singapore Airlines Suite",
      details: '35" Lie-Flat Bed • Fine Dining on Demand • 32" 4K Display',
    },
  },
  {
    id: "ba138",
    carrierId: "ba",
    logo: "BA",
    airline: "British Airways",
    flightNo: "BA 138",
    aircraft: "Boeing 777-300ER • Concorde Room Access",
    depart: "13:10",
    arrive: "18:25",
    departAirport: "BOM (T2)",
    arriveAirport: "LHR (T5)",
    duration: "9h 45m",
    minutes: 585,
    stops: 0,
    route: "Fastest Direct Route",
    highlights: ["Concorde Room", "Chauffeur Drive"],
    price: 215000,
    miles: "+10,750 Sovereign Miles",
    rating: 4.6,
    tag: "Direct Non-Stop",
    suite: {
      model: "777",
      title: "British Airways First Suite",
      details: '6\'6" Flat Bed • Ritz-Carlton Dining • 23" HD Screen',
    },
  },
    {
        id: "ai101",
        carrierId: "ai",
        logo: "AI",
        airline: "Air India",
        flightNo: "AI 101",
        aircraft: "Boeing 787-9 • Maharaja Suite Certified",
        depart: "22:00",
        arrive: "04:30",
        departAirport: "BOM (T2)",
        arriveAirport: "LHR (T3)",
        duration: "10h 30m",
        minutes: 630,
        stops: 0,
        route: "Maharaja Suite Experience",
        highlights: ["Private Suite", "Chauffeur Drive", "Royal Dining"],
        price: 210000,
        miles: "+11,000 Sovereign Miles credited",
        rating: 4.7,
        tag: "Direct Non-Stop",
        suite: {
        model: "787",
        title: "Air India Maharaja Suite",
        details: '6\'3" Lie-Flat Bed • Royal Dining • 24" HD Screen',
        },
    },
    {
        id: "ek503",
        carrierId: "ek",
        logo: "EK",
        airline: "Emirates",
        flightNo: "EK 503",
        aircraft: "Airbus A380-800 • Sovereign Tier Certified",
        depart: "15:30",
        arrive: "20:15",
        departAirport: "BOM (T2)",
        arriveAirport: "LHR (T3)",
        duration: "9h 45m",
        minutes: 585,
        stops: 0,
        route: "Shower Spa & SkyLounge",
        highlights: ["Private Suite", "Chauffeur Drive", "Bvlgari Amenity Kit", "Zero Cancellation Fee"],
        price: 250000,
        miles: "+12,250 Sovereign Miles credited",
        rating: 4.9,
        badge: "Premier Suite Choice",
        suite: {
            model: "A380",
            title: "Emirates Private Suite",
            details: '82" Lie-Flat Bed • Bowers & Wilkins Audio • 32" HD Cinema Display',
        },
    },
];

export const fareDays: FareDay[] = [
  { id: "wed16", label: "WED 16 OCT", date: "2025-10-16", fare: 285000, note: "4 Suites Left" },
  { id: "thu17", label: "THU 17 OCT", date: "2025-10-17", fare: 272000, note: "2 Suites Left" },
  { id: "fri18", label: "FRI 18 OCT", date: "2025-10-18", fare: 245000, note: "Selected Date" },
  { id: "sat19", label: "SAT 19 OCT", date: "2025-10-19", fare: 290000, note: "6 Suites Left" },
  { id: "sun20", label: "SUN 20 OCT", date: "2025-10-20", fare: 310000, note: "Peak Demand" },
  { id: "mon21", label: "MON 21 OCT", date: "2025-10-21", fare: 265000, note: "3 Suites Left" },
  { id: "tue22", label: "TUE 22 OCT", date: "2025-10-22", fare: 278000, note: "5 Suites Left" },
];

export const seats: Seat[] = [
  { id: "1A", position: "Occupied" },
  { id: "1E", position: "Center" },
  { id: "1F", position: "Center" },
  { id: "1K", position: "Occupied" },
  { id: "2A", position: "Window" },
  { id: "2E", position: "Center" },
  { id: "2F", position: "Center" },
  { id: "2K", position: "Window" },
    // { id: "3A", position: "Occupied" },
    // { id: "3E", position: "Center" },
    // { id: "3F", position: "Center" },
    // { id: "3K", position: "Occupied" },
];

export const groundProtocols = [
  "Chauffeur Airport Escrow (Mumbai)",
  "Terminal VIP Meet & Greet Lounge Escort",
  "Heathrow Fast-track Border Clearance",
];

export const departureWindows: { name: DepartureWindow; range: string }[] = [
  { name: "Morning", range: "04:00 - 11:59" },
  { name: "Afternoon", range: "12:00 - 16:59" },
  { name: "Evening", range: "17:00 - 20:59" },
  { name: "Night", range: "21:00 - 03:59" },
];

export function windowOf(time: string): DepartureWindow {
  const hour = Number(time.split(":")[0]);
  if (hour >= 4 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 17) return "Afternoon";
  if (hour >= 17 && hour < 21) return "Evening";
  return "Night";
}

export const defaultPlaces: Place[] = [
  { code: "BLR", name: "Bengaluru (Kempegowda)" },
  { code: "BOM", name: "Mumbai (Chhatrapati Shivaji)" },
  { code: "DEL", name: "New Delhi (Indira Gandhi)" },
  { code: "LHR", name: "London (Heathrow VIP)" },
  { code: "DXB", name: "Dubai (Al Maktoum)" },
  { code: "SIN", name: "Singapore (Changi JetQuay)" },
  { code: "ZRH", name: "Zurich (Kloten)" },
];