require('dotenv').config();
const { sequelize, Role, User } = require('../models');
const { hashPassword } = require('../utils/password');

const ROLE_NAMES = ['ADMIN', 'GRANTOR', 'GRANTEE'];

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync(); // create tables if they don't exist yet

    // eslint-disable-next-line no-console
    console.log('Seeding roles...');
    const roles = {};
    for (const name of ROLE_NAMES) {
      const [role] = await Role.findOrCreate({ where: { name } });
      roles[name] = role;
    }

    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@grantportal.com';
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });

    if (!existingAdmin) {
      // eslint-disable-next-line no-console
      console.log('Creating default admin user...');
      const passwordHash = await hashPassword(process.env.DEFAULT_ADMIN_PASSWORD || 'ChangeMe123!');
      const admin = await User.create({
        name: process.env.DEFAULT_ADMIN_NAME || 'Portal Administrator',
        email: adminEmail,
        passwordHash,
      });
      await admin.addRole(roles.ADMIN);
      // eslint-disable-next-line no-console
      console.log(`Default admin created: ${adminEmail}`);
    } else {
      // eslint-disable-next-line no-console
      console.log('Default admin already exists, skipping.');
    }

    // eslint-disable-next-line no-console
    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
