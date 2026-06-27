require('dotenv').config();
const { sequelize, Role } = require('../src/models');

const ROLE_NAMES = ['ADMIN', 'GRANTOR', 'GRANTEE'];

async function setupTestDb() {
  await sequelize.sync({ force: true });
  for (const name of ROLE_NAMES) {
    await Role.findOrCreate({ where: { name } });
  }
}

async function teardownTestDb() {
  await sequelize.close();
}

module.exports = { setupTestDb, teardownTestDb };
