const {
  request,
  app,
  futureDate,
  createGuestUser,
  createAdminUser,
  createSampleRoom,
} = require('./helpers');

describe('Rooms & Availability API', () => {
  it('ROOM-01: searches, filters by price/guests/amenities, and paginates rooms', async () => {
    await createSampleRoom({
      title: 'Budget Cozy Room',
      category: 'Standard',
      price: 90,
      maxGuests: 1,
      amenities: ['High-Speed WiFi'],
    });
    await createSampleRoom({
      title: 'Ocean Horizon Penthouse',
      category: 'Presidential',
      price: 550,
      maxGuests: 5,
      amenities: ['High-Speed WiFi', 'Private Jacuzzi', 'Ocean View'],
    });

    const res = await request(app).get('/api/rooms').query({
      search: 'Ocean',
      minPrice: 400,
      maxPrice: 700,
      guests: 4,
      amenities: 'Ocean View',
      page: 1,
      limit: 5,
    });

    expect(res.status).toBe(200);
    expect(res.body.rooms).toHaveLength(1);
    expect(res.body.rooms[0].title).toBe('Ocean Horizon Penthouse');
    expect(res.body.pagination.total).toBe(1);
  });

  it('ROOM-02: allows admin to create a room and blocks guest creation', async () => {
    const { token: guestToken } = await createGuestUser();
    const { token: adminToken } = await createAdminUser();

    const payload = {
      title: 'Garden Villa Suite',
      category: 'Luxury',
      description: 'Private garden terrace suite with soaking tub and espresso bar.',
      price: 380,
      maxGuests: 4,
      amenities: ['High-Speed WiFi', 'Soaking Tub'],
      images: ['https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200'],
    };

    const guestRes = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${guestToken}`)
      .send(payload);
    expect(guestRes.status).toBe(403);

    const adminRes = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    expect(adminRes.status).toBe(201);
    expect(adminRes.body.room.title).toBe('Garden Villa Suite');
  });

  it('ROOM-03: allows admin to update a room', async () => {
    const { token: adminToken } = await createAdminUser();
    const room = await createSampleRoom({ price: 150 });

    const res = await request(app)
      .put(`/api/rooms/${room._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 195, isAvailable: false });

    expect(res.status).toBe(200);
    expect(res.body.room.price).toBe(195);
    expect(res.body.room.isAvailable).toBe(false);
  });

  it('ROOM-04: deletes unbooked room and prevents deletion of room with active booking', async () => {
    const { token: adminToken } = await createAdminUser();
    const { token: guestToken } = await createGuestUser();
    const unbookedRoom = await createSampleRoom({ title: 'Disposable Room' });
    const bookedRoom = await createSampleRoom({ title: 'Active Booked Room' });

    // Book bookedRoom
    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        roomId: bookedRoom._id.toString(),
        checkIn: futureDate(5),
        checkOut: futureDate(7),
        numberOfGuests: 1,
      });

    const blockedDelete = await request(app)
      .delete(`/api/rooms/${bookedRoom._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(blockedDelete.status).toBe(409);

    const okDelete = await request(app)
      .delete(`/api/rooms/${unbookedRoom._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(okDelete.status).toBe(200);
  });

  it('ROOM-05: checks live availability and calculates nights and totalPrice', async () => {
    const room = await createSampleRoom({ price: 250, maxGuests: 2 });

    const res = await request(app).get('/api/rooms/availability').query({
      roomId: room._id.toString(),
      checkIn: futureDate(10),
      checkOut: futureDate(14),
      guests: 2,
    });

    expect(res.status).toBe(200);
    expect(res.body.available).toBe(true);
    expect(res.body.numberOfNights).toBe(4);
    expect(res.body.totalPrice).toBe(1000);
  });
});
