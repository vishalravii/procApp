const sequelize = require('./config/database');
const User = require('./models/User');
const ItemRequest = require('./models/ItemRequest');
const { seedDatabase } = require('./seed');

async function initDb() {
  try {
    await sequelize.sync({ force: process.argv.includes('--force') });
    console.log('Database synced');
    await seedDatabase();
    console.log('Database ready');
  } catch (error) {
    console.error('initDb failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

initDb();
