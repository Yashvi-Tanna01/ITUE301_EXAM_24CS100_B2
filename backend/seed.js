require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

// Seed 3 doctors and 1 doctor login user
async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Doctor.deleteMany({});
    await Doctor.insertMany([
      {
        name: 'Dr. Asha Mehta',
        specialization: 'General Physician',
        consultationFee: 500,
        isAvailable: true
      },
      {
        name: 'Dr. Rohan Kulkarni',
        specialization: 'Cardiologist',
        consultationFee: 1200,
        isAvailable: true
      },
      {
        name: 'Dr. Priya Nair',
        specialization: 'Dermatologist',
        consultationFee: 800,
        isAvailable: false
      }
    ]);

    const hashedPassword = await bcrypt.hash('doctor123', 10);
    await User.deleteMany({ email: 'doctor@medislot.com' });
    await User.create({
      name: 'Dr. Asha Mehta',
      email: 'doctor@medislot.com',
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor'
    });

    console.log('Seed completed successfully');
    await mongoose.disconnect();
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
