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
    expect(statsRes.body.stats.cancelledBookings).toBe(1);
    expect(statsRes.body.stats.totalRevenue).toBe(1000);
  });

  it('ADMIN-03 & ADMIN-04: prevents conflicting reactivation and invalid status transitions', async () => {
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

    // Attempt to reactivate booking A -> must be rejected with 409 Conflict
    const reactivateConflict = await request(app)
      .patch(`/api/admin/bookings/${bA.body.booking._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'confirmed' });
    expect(reactivateConflict.status).toBe(409);

    // Move booking B pending -> confirmed -> completed, then reject completed -> pending
    await request(app)
      .patch(`/api/admin/bookings/${bB.body.booking._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'confirmed' });
    await request(app)
      .patch(`/api/admin/bookings/${bB.body.booking._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'completed' });

    const invalidTransition = await request(app)
      .patch(`/api/admin/bookings/${bB.body.booking._id}/status`)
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
