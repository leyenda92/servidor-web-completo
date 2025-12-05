const request = require('supertest');

describe('Tests del servidor', () => {
  let server;
  let app;

  beforeAll(() => {
    app = require('../server');
    server = app.listen(0); // Puerto aleatorio
  });

  afterAll((done) => {
    server.close(done);
  });

  test('GET / debe devolver 200', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
  });

  test('POST /api/auth/register debe crear usuario', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        password: 'test123',
        email: 'test@test.com'
      });
    expect(response.status).toBe(200);
    expect(response.body.user.username).toBe('testuser');
  });

  test('POST /api/auth/login debe iniciar sesión', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'admin',
        password: 'admin123'
      });
    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Login exitoso');
  });

  test('GET /api/metrics debe devolver métricas', async () => {
    const response = await request(app).get('/api/metrics');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('totalRequests');
  });
});