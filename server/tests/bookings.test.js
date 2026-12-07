const ReservationLock = require('../models/ReservationLock');
const {
  request,
  app,
  futureDate,
  createGuestUser,
  createSampleRoom,
} = require('./helpers');

describe('Booking Creation, Consistency & Concurrency API', () => {
  it('BOOK-01: creates a reservation with accurate nights and totalPrice calculation', async () => {
    const { token } = await createGuestUser();
    const room = await createSampleRoom({ price: 180, maxGuests: 3 });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(3),
        checkOut: futureDate(6),
        numberOfGuests: 2,
        specialRequests: 'High floor please',
      });

    expect(res.status).toBe(201);
    expect(res.body.booking.numberOfNights).toBe(3);
    expect(res.body.booking.pricePerNight).toBe(180);
    expect(res.body.booking.totalPrice).toBe(540);
    expect(res.body.booking.status).toBe('pending');

    const lockCount = await ReservationLock.countDocuments({ booking: res.body.booking._id });
    expect(lockCount).toBe(3);
  });

  it('BOOK-02: rejects overlapping dates while permitting back-to-back check-out/check-in', async () => {
    const { token: token1 } = await createGuestUser();
    const { token: token2 } = await createGuestUser();
    const room = await createSampleRoom({ price: 200 });

    const first = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token1}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(10),
        checkOut: futureDate(14),
        numberOfGuests: 1,
      });
    expect(first.status).toBe(201);

    // Partial overlap (day 12 to day 16) -> 409
    const overlap = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token2}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(12),
        checkOut: futureDate(16),
        numberOfGuests: 1,
      });
    expect(overlap.status).toBe(409);

    // Adjacent check-in on day 14 (exact check-out day of first booking) -> 201
    const adjacent = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token2}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(14),
        checkOut: futureDate(16),
        numberOfGuests: 1,
      });
    expect(adjacent.status).toBe(201);
  });

  it('BOOK-03: rejects past dates, checkOut <= checkIn, and invalid calendar dates', async () => {
    const { token } = await createGuestUser();
    const room = await createSampleRoom();

    const pastRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        roomId: room._id.toString(),
        checkIn: '2020-01-01',
        checkOut: '2020-01-03',
        numberOfGuests: 1,
      });
    expect(pastRes.status).toBe(400);

    const reversedRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(8),
        checkOut: futureDate(6),
        numberOfGuests: 1,
      });
    expect(reversedRes.status).toBe(400);

    const invalidCalRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        roomId: room._id.toString(),
        checkIn: '2027-02-30',
        checkOut: '2027-03-02',
        numberOfGuests: 1,
      });
    expect(invalidCalRes.status).toBe(400);
  });

  it('BOOK-04: rejects bookings exceeding room guest capacity', async () => {
    const { token } = await createGuestUser();
    const room = await createSampleRoom({ maxGuests: 2 });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(5),
        checkOut: futureDate(7),
        numberOfGuests: 4,
      });

    expect(res.status).toBe(400);
  });

  it('BOOK-05: rejects booking an unavailable/disabled room', async () => {
    const { token } = await createGuestUser();
    const room = await createSampleRoom({ isAvailable: false });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(5),
        checkOut: futureDate(7),
        numberOfGuests: 1,
      });

    expect(res.status).toBe(400);
  });

  it('BOOK-06: enforces guest ownership on booking view and cancellation', async () => {
    const { token: ownerToken } = await createGuestUser();
    const { token: otherToken } = await createGuestUser();
    const room = await createSampleRoom();

    const created = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(5),
        checkOut: futureDate(7),
        numberOfGuests: 1,
      });
    const bookingId = created.body.booking._id;

    const viewRes = await request(app)
      .get(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(viewRes.status).toBe(403);

    const cancelRes = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(cancelRes.status).toBe(403);
  });

  it('BOOK-07 & BOOK-08: cancels idempotently, releases locks, and allows re-booking', async () => {
    const { token: guest1 } = await createGuestUser();
    const { token: guest2 } = await createGuestUser();
    const room = await createSampleRoom();
    const checkIn = futureDate(20);
    const checkOut = futureDate(23);

    const created = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guest1}`)
      .send({ roomId: room._id.toString(), checkIn, checkOut, numberOfGuests: 1 });
    const bookingId = created.body.booking._id;

    // First cancel
    const cancel1 = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${guest1}`);
    expect(cancel1.status).toBe(200);
    expect(cancel1.body.booking.status).toBe('cancelled');

    const remainingLocks = await ReservationLock.countDocuments({ booking: bookingId });
    expect(remainingLocks).toBe(0);

    // Repeated cancel (idempotent)
    const cancel2 = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${guest1}`);
    expect(cancel2.status).toBe(200);
    expect(cancel2.body.booking.status).toBe('cancelled');

    // Re-booking same dates by another guest now succeeds
    const rebook = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guest2}`)
      .send({ roomId: room._id.toString(), checkIn, checkOut, numberOfGuests: 1 });
    expect(rebook.status).toBe(201);
  });

  it('BOOK-09: handles concurrent booking requests safely without double-booking', async () => {
    const users = await Promise.all([
      createGuestUser(),
      createGuestUser(),
      createGuestUser(),
      createGuestUser(),
      createGuestUser(),
    ]);
    const room = await createSampleRoom({ price: 300 });
    const checkIn = futureDate(30);
    const checkOut = futureDate(33);

    const responses = await Promise.all(
      users.map(({ token }) =>
        request(app)
          .post('/api/bookings')
          .set('Authorization', `Bearer ${token}`)
          .send({
            roomId: room._id.toString(),
            checkIn,
            checkOut,
            numberOfGuests: 2,
          })
      )
    );

    const successes = responses.filter((r) => r.status === 201);
    const conflicts = responses.filter((r) => r.status === 409);

    expect(successes).toHaveLength(1);
    expect(conflicts).toHaveLength(4);
  });
});
