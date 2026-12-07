const ReservationLock = require('../models/ReservationLock');
const {
  request,
  app,
  futureDate,
  createGuestUser,
  createAdminUser,
  createSampleRoom,
} = require('./helpers');

describe('Admin Dashboard, Status & User Management API', () => {
  it('ADMIN-01: blocks non-admin guests from admin routes', async () => {
    const { token: guestToken } = await createGuestUser();

    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${guestToken}`);

    expect(res.status).toBe(403);
  });

  it('ADMIN-02: computes accurate dashboard stats and excludes cancelled revenue', async () => {
    const { token: adminToken } = await createAdminUser();
    const { token: guestToken } = await createGuestUser();
    const room = await createSampleRoom({ price: 200 });

    // Booking 1: 2 nights = $400 (pending -> confirmed)
    const b1 = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(5),
        checkOut: futureDate(7),
        numberOfGuests: 1,
      });

    await request(app)
      .patch(`/api/admin/bookings/${b1.body.booking._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'confirmed' });

    // Booking 2: 3 nights = $600 (pending)
    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(10),
        checkOut: futureDate(13),
        numberOfGuests: 1,
      });

    // Booking 3: 2 nights = $400 -> cancelled (excluded from revenue)
    const b3 = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        roomId: room._id.toString(),
        checkIn: futureDate(15),
        checkOut: futureDate(17),
        numberOfGuests: 1,
      });

    await request(app)
      .patch(`/api/bookings/${b3.body.booking._id}/cancel`)
      .set('Authorization', `Bearer ${guestToken}`);

    const statsRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(statsRes.status).toBe(200);
    expect(statsRes.body.stats.totalRooms).toBe(1);
    expect(statsRes.body.stats.totalUsers).toBe(2);
    expect(statsRes.body.stats.totalBookings).toBe(3);
    expect(statsRes.body.stats.confirmedBookings).toBe(1);
    expect(statsRes.body.stats.pendingBookings).toBe(1);
    expect(statsRes.body.stats.checkedInBookings).toBe(0);
    expect(statsRes.body.stats.occupancyRate).toBe(0);
    expect(statsRes.body.stats.cancelledBookings).toBe(1);
    expect(statsRes.body.stats.totalRevenue).toBe(1000);
  });

  it('ADMIN-03 & ADMIN-04: enforces full booking lifecycle (pending->confirmed->checked_in->checked_out->completed), timestamps, locks & invalid transitions', async () => {
    const { token: adminToken } = await createAdminUser();
    const { token: guestToken } = await createGuestUser();
    const room = await createSampleRoom({ price: 150 });
    const checkIn = futureDate(20);
    const checkOut = futureDate(22);

    // Create booking A and cancel it
    const bA = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId: room._id.toString(), checkIn, checkOut, numberOfGuests: 1 });
    await request(app)
      .patch(`/api/bookings/${bA.body.booking._id}/cancel`)
      .set('Authorization', `Bearer ${guestToken}`);

    // Create booking B on same dates
    const bB = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId: room._id.toString(), checkIn, checkOut, numberOfGuests: 1 });
    const bookingBId = bB.body.booking._id;

    // Attempt to reactivate booking A -> must be rejected with 409 Conflict
    const reactivateConflict = await request(app)
      .patch(`/api/admin/bookings/${bA.body.booking._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'confirmed' });
    expect(reactivateConflict.status).toBe(409);

    // Reject skipping confirmed -> completed directly
    const confirmRes = await request(app)
      .patch(`/api/admin/bookings/${bookingBId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'confirmed' });
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.booking.confirmedAt).toBeTruthy();

    const skipCheckIn = await request(app)
      .patch(`/api/admin/bookings/${bookingBId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'completed' });
    expect(skipCheckIn.status).toBe(400);

    // Check In (keeps locks & updates occupancy)
    const checkInRes = await request(app)
      .patch(`/api/admin/bookings/${bookingBId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'checked_in' });
    expect(checkInRes.status).toBe(200);
    expect(checkInRes.body.booking.status).toBe('checked_in');
    expect(checkInRes.body.booking.checkedInAt).toBeTruthy();

    const locksDuringStay = await ReservationLock.countDocuments({ booking: bookingBId });
    expect(locksDuringStay).toBe(2);

    const occStats = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(occStats.body.stats.checkedInBookings).toBe(1);
    expect(occStats.body.stats.occupancyRate).toBe(100);

    // Cannot cancel once checked_in
    const cancelCheckedIn = await request(app)
      .patch(`/api/bookings/${bookingBId}/cancel`)
      .set('Authorization', `Bearer ${guestToken}`);
    expect(cancelCheckedIn.status).toBe(400);

    // Check Out (releases locks & stores checkedOutAt)
    const checkOutRes = await request(app)
      .patch(`/api/admin/bookings/${bookingBId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'checked_out' });
    expect(checkOutRes.status).toBe(200);
    expect(checkOutRes.body.booking.status).toBe('checked_out');
    expect(checkOutRes.body.booking.checkedOutAt).toBeTruthy();

    const locksAfterCheckOut = await ReservationLock.countDocuments({ booking: bookingBId });
    expect(locksAfterCheckOut).toBe(0);

    // Complete stay & reject completed -> pending
    const completeRes = await request(app)
      .patch(`/api/admin/bookings/${bookingBId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'completed' });
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.booking.completedAt).toBeTruthy();

    const invalidTransition = await request(app)
      .patch(`/api/admin/bookings/${bookingBId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'pending' });
    expect(invalidTransition.status).toBe(400);
  });

  it('ADMIN-05: manages guest users while preventing privilege escalation and admin deactivation', async () => {
    const { user: adminUser, token: adminToken } = await createAdminUser();
    const { user: guestUser } = await createGuestUser();

    // Prevent role escalation
    const escalateRes = await request(app)
      .patch(`/api/admin/users/${guestUser._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'admin' });
    expect(escalateRes.status).toBe(403);

    // Prevent deactivating admin
    const disableAdminRes = await request(app)
      .patch(`/api/admin/users/${adminUser._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(disableAdminRes.status).toBe(400);

    // Allow deactivating guest
    const disableGuestRes = await request(app)
      .patch(`/api/admin/users/${guestUser._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(disableGuestRes.status).toBe(200);
    expect(disableGuestRes.body.user.isActive).toBe(false);
  });
});
