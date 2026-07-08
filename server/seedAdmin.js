import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/BookingSystem';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@bookingsystem.com' });
    if (existingAdmin) {
      console.log('⚠️  Admin account already exists!');
      console.log('Deleting existing admin to recreate with correct password...');
      await User.deleteOne({ email: 'admin@bookingsystem.com' });
    }

    // Create admin user with plain text password - the model's pre-save hook will hash it
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@bookingsystem.com',
      password: 'admin123', // Plain text - model will hash it
      role: 'admin'
    });

    console.log('✅ Admin account created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email:    admin@bookingsystem.com');
    console.log('Password: admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('⚠️  Please change the password after first login!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();