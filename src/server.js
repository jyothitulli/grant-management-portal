require('dotenv').config();
const app = require('./app');
const sequelize = require('./config/database');
const { connectRedis } = require('./config/redis');
require('./models'); // ensure associations are registered

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    // eslint-disable-next-line no-console
    console.log('Database connection established.');

    await connectRedis();
    // eslint-disable-next-line no-console
    console.log('Redis connection established.');

    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Grant Management Portal API listening on port ${PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
