import { Db, db } from '../services/payment.service';

// The fare is per seat. Money is returned as text in paise.
export const flightRepository = {
  search: (origin: string, destination: string, date: string, cabin: string, sort: string) => db.$queryRaw<any[]>`
    SELECT id, carrier_code, carrier_name, flight_no, aircraft, origin, destination, depart_at,
           arrive_at, duration_min, stops, cabin, fare_paise::text AS fare_paise, miles_credit,
           amenities_json AS amenities,
           (SELECT COUNT(*)::int FROM flight_seats s WHERE s.flight_id = f.id AND s.status = 'available') AS seats_left
    FROM flights f
    WHERE origin = ${origin} AND destination = ${destination} AND cabin = ${cabin} AND is_active
      AND (depart_at AT TIME ZONE 'Asia/Kolkata')::date = ${date}::date AND depart_at > now()
    ORDER BY CASE WHEN ${sort} = 'cheapest' THEN fare_paise ELSE duration_min END, depart_at
    LIMIT 50`,

  calendar: (origin: string, destination: string, from: string, cabin: string) => db.$queryRaw<any[]>`
    SELECT ((depart_at AT TIME ZONE 'Asia/Kolkata')::date)::text AS date,
           MIN(fare_paise)::text AS lowest_fare_paise
    FROM flights
    WHERE origin = ${origin} AND destination = ${destination} AND cabin = ${cabin} AND is_active
      AND depart_at > now()
      AND (depart_at AT TIME ZONE 'Asia/Kolkata')::date >= ${from}::date
      AND (depart_at AT TIME ZONE 'Asia/Kolkata')::date < ${from}::date + 7
    GROUP BY 1 ORDER BY 1`,

  seats: (flightId: number) => db.$queryRaw<any[]>`
    SELECT seat_no, position, status FROM flight_seats WHERE flight_id = ${flightId}::int ORDER BY seat_no`,

  bookable: (flightId: number, tx: Db) => tx.$queryRaw<any[]>`
    SELECT carrier_name, flight_no, fare_paise::text AS fare_paise, miles_credit FROM flights
    WHERE id = ${flightId}::int AND is_active AND depart_at > now()`,

  // Succeeds for only one buyer
  takeSeat: (flightId: number, seat: string, tx: Db) => tx.$executeRaw`
    UPDATE flight_seats SET status = 'occupied'
    WHERE flight_id = ${flightId}::int AND seat_no = ${seat} AND status = 'available'`,

  bookings: (userId: number, id: number | null = null, tx: Db = db) => tx.$queryRaw<any[]>`
    SELECT b.id, b.booking_ref, b.flight_id, f.flight_no, f.origin, f.destination, f.depart_at,
           b.seat_no, b.trip_type, b.total_paise::text AS total_paise, b.status,
           t.txn_ref, b.created_at
    FROM flight_bookings b JOIN flights f ON f.id = b.flight_id
    LEFT JOIN transactions t ON t.id = b.transaction_id
    WHERE b.user_id = ${userId}::int AND (${id}::int IS NULL OR b.id = ${id}::int)
    ORDER BY b.created_at DESC LIMIT 100`,
};
