require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/connect');
const User = require('../models/UserSchema');
const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');

const seedDemo = async () => {
  try {
    await connectDB();

    // 1. Seed Admin
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@rentease.com').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: 'Platform Admin',
        email: adminEmail,
        password: adminPassword,
        type: 'admin',
        granted: true,
      });
    }

    // 2. Seed Granted Owner
    let ownerGranted = await User.findOne({ email: 'owner@rentease.com' });
    if (!ownerGranted) {
      ownerGranted = await User.create({
        name: 'Budi Santoso',
        email: 'owner@rentease.com',
        password: 'Owner@12345',
        type: 'owner',
        granted: true,
        phone: '+62 812-3456-7890',
      });
    }

    // 3. Seed Pending Owner (ungranted)
    let ownerPending = await User.findOne({ email: 'pendingowner@rentease.com' });
    if (!ownerPending) {
      ownerPending = await User.create({
        name: 'Siti Aminah',
        email: 'pendingowner@rentease.com',
        password: 'Owner@12345',
        type: 'owner',
        granted: false,
        phone: '+62 813-9876-5432',
      });
    }

    // 4. Seed Renter
    let renter = await User.findOne({ email: 'renter@rentease.com' });
    if (!renter) {
      renter = await User.create({
        name: 'Andi Pratama',
        email: 'renter@rentease.com',
        password: 'Renter@12345',
        type: 'renter',
        granted: true,
        phone: '+62 857-1122-3344',
      });
    }

    // 5. Seed Sample Properties (only if none exist for granted owner)
    const existingPropsCount = await Property.countDocuments({ ownerId: ownerGranted._id });
    let createdProperties = [];
    if (existingPropsCount === 0) {
      createdProperties = await Property.insertMany([
        {
          ownerId: ownerGranted._id,
          ownerName: ownerGranted.name,
          propertyType: 'residential',
          propertyAdType: 'rent',
          propertyAddress: 'Jl. Kemang Raya No. 12, Jakarta Selatan',
          ownerContact: '+62 812-3456-7890',
          propertyAmt: 8500000,
          propertyImages: [
            'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
          ],
          additionalInfo: '2 Bedroom modern house, semi-furnished, carport & garden.',
          isAvailable: true,
        },
        {
          ownerId: ownerGranted._id,
          ownerName: ownerGranted.name,
          propertyType: 'residential',
          propertyAdType: 'rent',
          propertyAddress: 'Jl. Dago Pakar No. 45, Bandung',
          ownerContact: '+62 812-3456-7890',
          propertyAmt: 6200000,
          propertyImages: [
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
          ],
          additionalInfo: 'Cozy 3 BHK hillside home with mountain view and Wi-Fi.',
          isAvailable: true,
        },
        {
          ownerId: ownerGranted._id,
          ownerName: ownerGranted.name,
          propertyType: 'commercial',
          propertyAdType: 'rent',
          propertyAddress: 'Ruko Sudirman Park Blok B5, Jakarta Pusat',
          ownerContact: '+62 812-3456-7890',
          propertyAmt: 18000000,
          propertyImages: [
            'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
          ],
          additionalInfo: '2-floor commercial office/shop space near MRT station.',
          isAvailable: true,
        },
        {
          ownerId: ownerGranted._id,
          ownerName: ownerGranted.name,
          propertyType: 'residential',
          propertyAdType: 'sale',
          propertyAddress: 'Cluster Emerald No. 8, BSD City, Tangerang',
          ownerContact: '+62 812-3456-7890',
          propertyAmt: 1450000000,
          propertyImages: [
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
          ],
          additionalInfo: 'Brand new minimalist house, 3 bedrooms, 24/7 security.',
          isAvailable: false,
        },
      ]);
    } else {
      createdProperties = await Property.find({ ownerId: ownerGranted._id });
    }

    // 6. Seed Sample Bookings (only if renter has no bookings yet)
    const existingBookings = await Booking.countDocuments({ userId: renter._id });
    if (existingBookings === 0 && createdProperties.length >= 4) {
      await Booking.insertMany([
        {
          propertyId: createdProperties[0]._id,
          ownerId: ownerGranted._id,
          userId: renter._id,
          userName: renter.name,
          phone: renter.phone,
          bookingStatus: 'pending',
        },
        {
          propertyId: createdProperties[3]._id,
          ownerId: ownerGranted._id,
          userId: renter._id,
          userName: renter.name,
          phone: renter.phone,
          bookingStatus: 'booked',
        },
      ]);
    }

    console.log('Demo seed completed successfully!');
    console.log('--- Demo Accounts ---');
    console.log(`Admin         : ${adminEmail} / ${adminPassword}`);
    console.log('Owner (Grant) : owner@rentease.com / Owner@12345');
    console.log('Owner (Pend.) : pendingowner@rentease.com / Owner@12345');
    console.log('Renter        : renter@rentease.com / Renter@12345');
    process.exit(0);
  } catch (err) {
    console.error('Failed to run demo seed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close().catch(() => {});
  }
};

seedDemo();
