/**
 * Creates (or promotes) a production administrator account.
 *
 * Usage (from the /server folder):
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='YourStrongPass#2026' ADMIN_NAME='Your Name' \
 *   MONGODB_URI='mongodb+srv://...' npm run create-admin
 *
 * On Windows PowerShell:
 *   $env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="YourStrongPass#2026"
 *   $env:MONGODB_URI="mongodb+srv://..."; npm run create-admin
 *
 * Safe to run repeatedly: if the email already exists it becomes an admin and
 * its password is reset to ADMIN_PASSWORD. Nothing else is deleted.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const run = async () => {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'Municipal Administrator').trim();
  const city = (process.env.ADMIN_CITY || 'Bengaluru').trim();
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('MONGODB_URI is required (use your MongoDB Atlas connection string).');
    process.exit(1);
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    console.error('ADMIN_EMAIL is required and must be a valid email.');
    process.exit(1);
  }
  if (password.length < 10) {
    console.error('ADMIN_PASSWORD is required and must be at least 10 characters.');
    process.exit(1);
  }
  if (['Admin@123456', 'Citizen@123'].includes(password)) {
    console.error('Do not use the public demo passwords. Choose a new strong password.');
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  console.log('Connected to MongoDB.');

  const passwordHash = await User.hashPassword(password);
  let user = await User.findOne({ email });

  if (user) {
    user.role = 'admin';
    user.isActive = true;
    user.passwordHash = passwordHash;
    await user.save();
    console.log(`Existing user ${email} is now an ADMIN and the password was updated.`);
  } else {
    user = await User.create({ name, email, passwordHash, role: 'admin', city, isActive: true });
    console.log(`Admin account created: ${email}`);
  }

  await mongoose.disconnect();
  process.exit(0);
};

run().catch(async (err) => {
  console.error('Failed to create admin:', err.message);
  try { await mongoose.disconnect(); } catch (_) {}
  process.exit(1);
});
