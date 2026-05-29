import type { Express } from 'express';
import { createApp } from '../../src/app';
import { resetDatabase, seedTestUsers, type TestUsers } from './db';

let cachedApp: Express | null = null;

export async function prepareTestApp(): Promise<{ app: Express; users: TestUsers }> {
  await resetDatabase();
  const users = await seedTestUsers();
  if (!cachedApp) {
    cachedApp = createApp();
  }
  return { app: cachedApp, users };
}
