/**
 * Reset demo user passwords without wiping requests.
 * Run: node scripts/reset-demo-users.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const sequelize = require('../config/database');
const { ensureDemoUsers } = require('../seed');

(async () => {
  try {
    await sequelize.sync();
    await ensureDemoUsers();
    console.log('Demo users updated:');
    console.log('  employee@company.com / emp123');
    console.log('  admin@company.com / admin123');
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
})();
