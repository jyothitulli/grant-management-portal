require('dotenv').config();
const { sequelize } = require('../models');

async function migrate() {
  try {
    await sequelize.authenticate();
    // eslint-disable-next-line no-console
    console.log('Connected. Syncing schema...');
    await sequelize.sync({ alter: true });
    // eslint-disable-next-line no-console
    console.log('Schema sync complete.');
    process.exit(0);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
