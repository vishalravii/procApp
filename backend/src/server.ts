import 'dotenv/config';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const sequelize = require('../config/database');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { seedDatabase } = require('../seed');
import { createApp } from './app';

const PORT = process.env.PORT || 5000;

async function syncDatabase() {
  const force = process.env.DB_FORCE === 'true';
  const alter =
    process.env.DB_ALTER === 'true' ||
    (process.env.DB_ALTER !== 'false' && process.env.NODE_ENV !== 'production');

  if (force) {
    console.log('DB_FORCE=true: recreating all tables');
  } else if (alter) {
    console.log('Syncing database schema (alter mode — adds missing columns)');
  }

  await sequelize.sync({ force, alter });
}

async function start() {
  const app = createApp();
  try {
    await syncDatabase();
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`API server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

export { createApp, syncDatabase };
