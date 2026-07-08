import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

const verifyAdmin = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/BookingSystem';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Find admin user
    const admin = await User.findOne({ email: 'admin@bookingsystem.com' });
    
    if (!admin) {
      console.log('❌ Admin account not found in database!');
      console.log('You may need to run the seed script again.');
    } else {
      console.log('✅ Admin account found:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('ID:', admin._id);
      console.log('Name:', admin.name);
      console.log('Email:', admin.email);
      console.log('Role:', admin.role);
      console.log('Password Hash:', admin.password.substring(0, 20) + '...');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Login credentials:');
      console.log('Email: admin@bookingsystem.com');
      console.log('Password: admin123');
    }

    // Show all users for debugging
    const allUsers = await User.find({});
    console.log('\n📋 All users in database:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    allUsers.forEach(user => {
      console.log(`- ${user.email} (${user.role})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

verifyAdmin();