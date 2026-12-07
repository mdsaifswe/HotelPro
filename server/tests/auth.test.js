const { request, app, createGuestUser } = require('./helpers');

describe('Authentication & Profile API', () => {
  it('AUTH-01: registers a new guest and ignores role escalation in payload', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Walker',
      email: 'Alice.Walker@Example.com',
      password: 'Password123!',
      role: 'admin',
      isActive: false,
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('alice.walker@example.com');
    expect(res.body.user.role).toBe('guest');
    expect(res.body.user.isActive).toBe(true);
    expect(res.body.user.password).toBeUndefined();
  });

  it('AUTH-02: rejects duplicate email registration', async () => {
    await createGuestUser({ email: 'dup@example.com' });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Duplicate User',
      email: 'DUP@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('AUTH-03: logs in with valid credentials and returns JWT', async () => {
    await createGuestUser({ email: 'login@example.com', password: 'secret123' });

    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'secret123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
  });

  it('AUTH-04: rejects invalid login credentials', async () => {
    await createGuestUser({ email: 'wrong@example.com', password: 'secret123' });

    const res = await request(app).post('/api/auth/login').send({
      email: 'wrong@example.com',
      password: 'wrongpassword',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('AUTH-05: authenticates /api/auth/me with valid JWT', async () => {
    const { token, user } = await createGuestUser();

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user._id).toBe(user._id.toString());
  });

  it('AUTH-06: rejects invalid or missing JWT on protected endpoints', async () => {
    const missingRes = await request(app).get('/api/auth/me');
    expect(missingRes.status).toBe(401);

    const invalidRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(invalidRes.status).toBe(401);
  });

  it('AUTH-07: allows authenticated user to update allowed profile fields without role escalation', async () => {
    const { token } = await createGuestUser();

    const res = await request(app)
      .patch('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Updated Name',
        phone: '+1-555-8899',
        address: '42 Ocean Drive',
        role: 'admin',
      });

    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe('Updated Name');
    expect(res.body.user.phone).toBe('+1-555-8899');
    expect(res.body.user.role).toBe('guest');
  });
});
