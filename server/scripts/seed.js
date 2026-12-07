const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Room = require('../models/Room');
const { ROLES } = require('../config/constants');

const SAMPLE_ROOMS = [
  {
    title: 'Standard Room',
    category: 'Standard',
    description:
      'A thoughtfully designed sanctuary featuring a plush queen-size bed, crisp Egyptian cotton linens, dedicated workspace, and rainfall shower. Ideal for solo travelers and business guests seeking refined comfort.',
    price: 120,
    maxGuests: 2,
    amenities: ['High-Speed WiFi', 'Smart TV', 'Air Conditioning', 'Rain Shower', 'Work Desk', 'Coffee Maker'],
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80',
    ],
    isAvailable: true,
    featured: false,
  },
  {
    title: 'Deluxe Room',
    category: 'Deluxe',
    description:
      'Spacious and sunlit room appointed with a king-size bed, lounge armchair, ambient lighting, and marble bathroom finishes. Enjoy serene courtyard views and complimentary morning espresso service.',
    price: 175,
    maxGuests: 2,
    amenities: ['High-Speed WiFi', 'King Bed', 'Mini Bar', 'Room Service', 'Air Conditioning', 'In-Room Safe', 'Smart TV'],
    images: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
    ],
    isAvailable: true,
    featured: true,
  },
  {
    title: 'Premium Room',
    category: 'Premium',
    description:
      'Elevated comfort on upper hotel floors featuring panoramic city skyline windows, artisanal bath amenities, dual-sink vanity, and priority concierge access for a seamless stay.',
    price: 225,
    maxGuests: 3,
    amenities: ['High-Speed WiFi', 'City View', 'Bathtub', 'Mini Bar', '24/7 Concierge', 'Bathrobes', 'Smart TV'],
    images: [
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    ],
    isAvailable: true,
    featured: false,
  },
  {
    title: 'Executive Suite',
    category: 'Executive',
    description:
      'Tailored for discerning executives, combining a separate living and meeting lounge with a private king bedroom, ergonomic workstation, Nespresso bar, and complimentary Executive Lounge privileges.',
    price: 310,
    maxGuests: 3,
    amenities: ['High-Speed WiFi', 'Separate Living Area', 'Executive Lounge', 'Workspace', 'Espresso Machine', 'Bathtub', 'Room Service'],
    images: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80',
    ],
    isAvailable: true,
    featured: true,
  },
  {
    title: 'Family Suite',
    category: 'Family',
    description:
      'Generously proportioned two-zone suite designed for families, offering a master king bedroom, twin bunk alcove, dining table, kitchenette, and kid-friendly entertainment package.',
    price: 340,
    maxGuests: 5,
    amenities: ['High-Speed WiFi', 'Two Bedrooms', 'Kitchenette', 'Dining Area', 'Smart TV', 'Bathtub', 'Air Conditioning'],
    images: [
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
    ],
    isAvailable: true,
    featured: false,
  },
  {
    title: 'Luxury Suite',
    category: 'Luxury',
    description:
      'Architectural elegance meets warm hospitality. Features curated contemporary artwork, soaking tub, private walk-in dressing room, Bose sound system, and bespoke evening turndown service.',
    price: 450,
    maxGuests: 4,
    amenities: ['High-Speed WiFi', 'Soaking Tub', 'Private Balcony', 'Mini Bar', 'Sound System', '24/7 Concierge', 'Spa Access'],
    images: [
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
    ],
    isAvailable: true,
    featured: true,
  },
  {
    title: 'Sea View Room',
    category: 'Sea View',
    description:
      'Wake up to tranquil coastal horizons from your private furnished terrace. Includes floor-to-ceiling sliding glass doors, coastal-inspired interiors, and luxury spa bath essentials.',
    price: 280,
    maxGuests: 2,
    amenities: ['High-Speed WiFi', 'Ocean View', 'Private Balcony', 'King Bed', 'Rain Shower', 'Breakfast Included', 'Air Conditioning'],
    images: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
    ],
    isAvailable: true,
    featured: true,
  },
  {
    title: 'Presidential Suite',
    category: 'Presidential',
    description:
      'Our crown-jewel penthouse residence spanning 1,800 sq ft with panoramic wrap-around terrace, grand dining salon, private jacuzzi spa, dedicated butler service, and airport chauffeur transfer.',
    price: 780,
    maxGuests: 6,
    amenities: ['High-Speed WiFi', 'Private Jacuzzi', 'Butler Service', 'Panoramic Terrace', 'Full Kitchen', 'Dining Salon', 'Airport Transfer', 'Spa Access'],
    images: [
      'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    ],
    isAvailable: true,
    featured: true,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB for seeding...');

    // 1. Seed default Admin safely without deleting existing users or bookings
    const adminEmail = 'admin@hotelpro.com';
    let adminUser = await User.findOne({ email: adminEmail });

    if (!adminUser) {
      adminUser = await User.create({
        name: 'HotelPro Administrator',
        email: adminEmail,
        password: 'admin123',
        phone: '+1 (555) 010-9900',
        address: '100 Grand Horizon Blvd, Suite 1, Miami, FL',
        role: ROLES.ADMIN,
        isActive: true,
      });
      console.log(`Created default admin account: ${adminEmail}`);
    } else {
      let updated = false;
      if (adminUser.role !== ROLES.ADMIN) {
        adminUser.role = ROLES.ADMIN;
        updated = true;
      }
      if (!adminUser.isActive) {
        adminUser.isActive = true;
        updated = true;
      }
      if (updated) {
        await adminUser.save();
        console.log(`Ensured default admin account privileges: ${adminEmail}`);
      } else {
        console.log(`Default admin account already exists: ${adminEmail}`);
      }
    }

    // 2. Seed sample rooms idempotently (insert if title does not exist, update metadata otherwise)
    let createdCount = 0;
    let existingCount = 0;

    for (const roomData of SAMPLE_ROOMS) {
      const existingRoom = await Room.findOne({ title: roomData.title });
      if (!existingRoom) {
        await Room.create(roomData);
        createdCount += 1;
      } else {
        existingCount += 1;
      }
    }

    console.log(
      `Seed complete: ${createdCount} room(s) created, ${existingCount} room(s) preserved.`
    );
    console.log('NOTE: Default admin credentials (admin@hotelpro.com / admin123) are for development only. Change before production.');
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

seedDatabase();
