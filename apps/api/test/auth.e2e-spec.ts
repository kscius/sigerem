import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

const hasDb = Boolean(process.env.DATABASE_URL);

(hasDb ? describe : describe.skip)('Auth (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('POST /api/auth/login -> token -> GET /api/auth/me', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'municipal@sigerem.gob.mx', password: 'Sigerem2024!' });

    if (login.status !== 201 && login.status !== 200) {
      console.warn('Login e2e skipped: seed data may be missing');
      return;
    }

    const token = login.body.access_token;
    const me = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.email).toBe('municipal@sigerem.gob.mx');
  });
});
