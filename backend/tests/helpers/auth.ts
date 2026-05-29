import type { Express } from 'express';
import request from 'supertest';

const TEST_PASSWORD = 'password123';

export async function login(
  app: Express,
  email: string
): Promise<string> {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email, password: TEST_PASSWORD });

  if (res.status !== 200 || !res.body.token) {
    throw new Error(`Login failed for ${email}: ${res.status} ${JSON.stringify(res.body)}`);
  }

  return res.body.token as string;
}

export function authHeader(token: string) {
  return { Authorization: `Bearer ${token}` };
}
