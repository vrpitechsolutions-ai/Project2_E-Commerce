import { flightRepository as repo } from '../repositories/flight.repository';
import { BookingInput } from '../validators/flight.validator';
import { PaymentError, addMiles, charge, findPayment, paymentTx, ref } from './payment.service';

export const flightService = {
  search: repo.search,
  calendar: repo.calendar,
  seats: repo.seats,
  bookings: repo.bookings,

  // The price always comes from the database, never from the request
  book: (userId: number, key: string, input: BookingInput) => paymentTx(userId, async (tx) => {
    const earlier = await findPayment(tx, userId, key, 'flight_booking');
    if (earlier) {
      const [b] = await repo.bookings(userId, earlier.related_id, tx);
      if (b.flight_id !== input.flight_id || b.seat_no !== input.seat_no)
        throw new PaymentError(422, 'Idempotency-Key was already used for another booking');
      return { replayed: true, booking: b };
    }
    const [flight] = await repo.bookable(input.flight_id, tx);
    if (!flight) throw new PaymentError(404, 'Flight not available');
    if (!(await repo.takeSeat(input.flight_id, input.seat_no, tx)))
      throw new PaymentError(409, 'Seat is not available');

    const [{ id }] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO flight_bookings (booking_ref, user_id, flight_id, seat_no, trip_type, total_paise,
        ground_services_json, status)
      VALUES (${ref('TKT')}, ${userId}::int, ${input.flight_id}::int, ${input.seat_no},
        ${input.trip_type}, ${flight.fare_paise}::bigint,
        ${JSON.stringify(input.ground_services)}::jsonb, 'confirmed')
      RETURNING id`;
    const paid = await charge(tx, {
      userId, key, amount: BigInt(flight.fare_paise), category: 'flight',
      payee: `${flight.carrier_name} ${flight.flight_no}`, relatedType: 'flight_booking', relatedId: id,
    });
    await tx.$executeRaw`UPDATE flight_bookings SET transaction_id = ${paid.id}::int WHERE id = ${id}::int`;
    await addMiles(tx, userId, flight.miles_credit, 'flight_booking', id);
    const [booking] = await repo.bookings(userId, id, tx);
    return { replayed: false, booking, wallet_balance_paise: paid.wallet_balance_paise };
  }),
};
