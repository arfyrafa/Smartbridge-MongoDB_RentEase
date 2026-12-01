require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/connect');
const User = require('../models/UserSchema');

const seedAdmin = async () => {
  try {
    await connectDB();

    const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || 'Admin@12345';

    const existing = await User.findOne({ email });
    if (existing) {
      if (existing.type !== 'admin') {
        console.error(`User with email ${email} already exists with role "${existing.type}".`);
        process.exit(1);
      }
      console.log(`Admin account already exists: ${email}`);
      process.exit(0);
    }

    await User.create({
      name: 'Platform Admin',
      email,
      password,
      type: 'admin',
      granted: true,
    });

    console.log(`Admin account created successfully: ${email}`);
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed admin:', err.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close().catch(() => {});
  }
};

seedAdmin();
