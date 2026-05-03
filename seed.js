require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User } = require('./models');

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();

  const passwordHash = await bcrypt.hash('Admin12345', 10);

  await User.findOrCreate({
    where: { email: 'admin@mediqueue.local' },
    defaults: {
      fullName: 'Адміністратор MediQueue',
      email: 'admin@mediqueue.local',
      passwordHash,
      role: 'admin',
      isEmailVerified: true
    }
  });

  console.log('Seed completed. Admin: admin@mediqueue.local / Admin12345');
  await sequelize.close();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
