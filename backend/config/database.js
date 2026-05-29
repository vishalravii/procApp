const path = require('path');
const { Sequelize } = require('sequelize');
require('dotenv').config();

// Always resolve DB path from backend/ (not process.cwd())
const storage =
  process.env.DB_STORAGE ||
  path.join(__dirname, '..', 'database.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage,
  logging: false,
});

module.exports = sequelize;