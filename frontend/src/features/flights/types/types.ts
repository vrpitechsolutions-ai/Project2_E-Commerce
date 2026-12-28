export type Mode = "flights" | "trains";
export type TripType = "One Way" | "Round Trip" | "Multi-City / Chauffeur Link";
export type SortKey = "fastest"|"price"|"earliest";
export type DepartureWindow = "Morning" | "Afternoon" | "Evening" | "Night";
export type Cabin = "first" | "business" | "jet";


export interface Place{
    
  code: string;
  name: string;
}

export interface Flight {
    id: string;
    carrierId: string;
    logo: string;
    airline: string;
    flightNo: string;
    aircraft: string;
    depart: string;
    arrive: string;
    departAirport: string;
    arriveAirport: string;
    duration: string;
    minutes: number;
    stops: 0 | 1;
    route: string;
    highlights: string[];
    price: number;
    miles: string;
    rating: number;
    badge?: string;
    tag?: string;
    suite: { model: string; title: string; details: string };
  }

  export interface Carrier {
    
    id: string;
    name: string;
    from: number;
  }

  export interface FareDay{
    id:string;
    label:string;
    date:string;
    fare:number;
    note:string;
  }

    export interface Seat{
        id:string;
      position:"Occupied"|"Center"|"Window";
    }

    export interface Filters {
        direct: boolean;
        oneStop: boolean;
        carriers: string[];
        windows: DepartureWindow[];
      }