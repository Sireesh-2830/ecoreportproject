const User = require('../models/User');
const { Report } = require('../models/Report');
const Notification = require('../models/Notification');
const { RewardTransaction } = require('../models/RewardTransaction');

const seedInitialDataIfEmpty = async () => {
  if (process.env.NODE_ENV === 'production') {
    console.log('Production environment detected. Skipping demo data seed.');
    return;
  }

  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log(`Database already has ${userCount} users. Skipping auto-seed.`);
      return;
    }

    console.log('Database is empty. Bootstrapping Bengaluru civic administration and initial citizen reports...');

    const adminPasswordHash = await User.hashPassword('Admin@123456');
    const admin = await User.create({
      name: 'BBMP Ward Engineer',
      email: 'admin@ecoreport.org',
      passwordHash: adminPasswordHash,
      role: 'admin',
      city: 'Bengaluru',
      phone: '+91 80 2266 0000',
      isActive: true
    });

    const clientPasswordHash = await User.hashPassword('Citizen@123');
    const client1 = await User.create({
      name: 'Kavitha Ramesh',
      email: 'kavitha.ramesh@example.com',
      passwordHash: clientPasswordHash,
      role: 'client',
      city: 'Bengaluru',
      phone: '+91 98450 12345',
      isActive: true,
      rewardPoints: 350,
      totalPointsEarned: 500,
      treesPlanted: 1
    });

    const client2 = await User.create({
      name: 'Rohan Hegde',
      email: 'rohan.hegde@example.com',
      passwordHash: clientPasswordHash,
      role: 'client',
      city: 'Bengaluru',
      phone: '+91 98451 98765',
      isActive: true,
      rewardPoints: 250,
      totalPointsEarned: 250,
      treesPlanted: 0
    });

    const sampleReports = [
      {
        reportId: 'ECO-2026-0001-8371',
        title: 'Overflowing Garbage Blackspot along 100 Feet Road',
        description: 'Commercial waste and packaging materials dumped on the pedestrian walkway near 12th Main junction. Obstructs foot traffic and creates foul odor.',
        category: 'Garbage and Waste',
        imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
        city: 'Bengaluru',
        locality: 'Indiranagar',
        address: '100 Feet Road, near 12th Main Junction, Ward 112',
        latitude: 12.9784,
        longitude: 77.6408,
        severity: 'High',
        status: 'In Progress',
        clientId: client1._id,
        assignedAdminId: admin._id,
        adminNotes: 'BBMP solid waste management compactor dispatched for clearance.',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: client1._id,
            changedByName: client1.name,
            notes: 'Submitted via citizen portal.',
            changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'Under Review',
            changedBy: admin._id,
            changedByName: admin.name,
            notes: 'Verified by Ward 112 health inspector.',
            changedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'Approved',
            changedBy: admin._id,
            changedByName: admin.name,
            notes: 'Approved for priority morning clearance.',
            changedAt: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'In Progress',
            changedBy: admin._id,
            changedByName: admin.name,
            notes: 'Sanitation squad active on site.',
            changedAt: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000)
          }
        ]
      },
      {
        reportId: 'ECO-2026-0002-4192',
        title: 'Chemical Runoff Entering Storm Drain near Bellandur Feeder Canal',
        description: 'Foamy chemical effluent observed entering the primary storm drainage canal. Noticeable pungent chemical smell along the service road.',
        category: 'Water Pollution',
        imageUrl: 'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?auto=format&fit=crop&w=800&q=80',
        city: 'Bengaluru',
        locality: 'Bellandur',
        address: 'Yemalur Main Road, near canal bridge, Ward 150',
        latitude: 12.9366,
        longitude: 77.6744,
        severity: 'Critical',
        status: 'Under Review',
        clientId: client1._id,
        assignedAdminId: admin._id,
        adminNotes: 'KSPCB regional officer notified for water sample collection.',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: client1._id,
            changedByName: client1.name,
            notes: 'Citizen submission with photo evidence.',
            changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'Under Review',
            changedBy: admin._id,
            changedByName: admin.name,
            notes: 'Inspection team dispatched for source tracing.',
            changedAt: new Date(Date.now() - 12 * 60 * 60 * 1000)
          }
        ]
      },
      {
        reportId: 'ECO-2026-0003-9021',
        title: 'Cluster of Deep Potholes on Koramangala 80 Feet Road',
        description: 'Series of three water-filled potholes after rainfall. Two-wheeler riders are losing balance while navigating around the cratered section.',
        category: 'Damaged Roads',
        imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
        city: 'Bengaluru',
        locality: 'Koramangala',
        address: '80 Feet Road, 4th Block, near Maharaja Signal',
        latitude: 12.9345,
        longitude: 77.6256,
        severity: 'High',
        status: 'Approved',
        clientId: client2._id,
        assignedAdminId: admin._id,
        adminNotes: 'Road infrastructure contractor assigned work order #BBMP-RD-2026-104.',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: client2._id,
            changedByName: client2.name,
            notes: 'Submitted via citizen portal.',
            changedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'Approved',
            changedBy: admin._id,
            changedByName: admin.name,
            notes: 'Inspected by assistant executive engineer. Cold-mix asphalt patching scheduled.',
            changedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
          }
        ]
      },
      {
        reportId: 'ECO-2026-0004-3382',
        title: 'Broken BWSSB Water Supply Main Flooding 8th Cross',
        description: 'Potable water pipeline rupture with steady flow submerging the street and leading to low water pressure in adjacent houses.',
        category: 'Water Leakage',
        imageUrl: 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80',
        city: 'Bengaluru',
        locality: 'Malleshwaram',
        address: '8th Cross Road, between Margosa and Sampige Road',
        latitude: 13.0031,
        longitude: 77.5701,
        severity: 'High',
        status: 'Resolved',
        clientId: client2._id,
        assignedAdminId: admin._id,
        adminNotes: 'BWSSB maintenance team replaced damaged collar joint and restored pressure.',
        resolvedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: client2._id,
            changedByName: client2.name,
            notes: 'Citizen submission with photo evidence.',
            changedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'In Progress',
            changedBy: admin._id,
            changedByName: admin.name,
            notes: 'BWSSB sub-division team on site.',
            changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'Resolved',
            changedBy: admin._id,
            changedByName: admin.name,
            notes: 'Pipe repaired, backfilled, and line pressure tested successfully.',
            changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
          }
        ]
      },
      {
        reportId: 'ECO-2026-0005-7719',
        title: 'Missing Stormwater Drain Slab near Bus Stop',
        description: 'Deep RCC roadside drain left uncovered without caution barricades directly opposite the BMTC bus shelter on 27th Main.',
        category: 'Open Drains',
        imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80',
        city: 'Bengaluru',
        locality: 'HSR Layout',
        address: '27th Main Road, Sector 1, near Agara Lake junction',
        latitude: 12.9165,
        longitude: 77.6514,
        severity: 'Critical',
        status: 'Submitted',
        clientId: client1._id,
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: client1._id,
            changedByName: client1.name,
            notes: 'Urgent citizen submission regarding safety hazard.',
            changedAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
          }
        ]
      },
      {
        reportId: 'ECO-2026-0006-6124',
        title: 'Dark Stretch: Inoperative LED Streetlights along 5th Main',
        description: 'Four consecutive municipal streetlights unlit for over one week between 11th and 14th Cross, reducing nighttime pedestrian visibility.',
        category: 'Broken Streetlights',
        imageUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=800&q=80',
        city: 'Bengaluru',
        locality: 'Jayanagar',
        address: '5th Main Road, 4th Block, near Post Office',
        latitude: 12.9288,
        longitude: 77.5834,
        severity: 'Medium',
        status: 'Resolved',
        clientId: client1._id,
        assignedAdminId: admin._id,
        adminNotes: 'BESCOM street light feeder line repaired and two photocell controllers replaced.',
        resolvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: client1._id,
            changedByName: client1.name,
            notes: 'Reported with GPS location.',
            changedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'Resolved',
            changedBy: admin._id,
            changedByName: admin.name,
            notes: 'All 4 luminaires restored to operational condition.',
            changedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
          }
        ]
      },
      {
        reportId: 'ECO-2026-0007-1582',
        title: 'Unauthorized Felling of Avenue Rain Tree on CMH Road',
        description: 'Commercial property contractors observed cutting branches and trunk of a mature avenue tree on public footpath without BBMP Forest Cell board.',
        category: 'Tree Cutting',
        imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80',
        city: 'Bengaluru',
        locality: 'Indiranagar',
        address: 'CMH Road, opposite Metro Pillar 42',
        latitude: 12.9780,
        longitude: 77.6382,
        severity: 'Critical',
        status: 'In Progress',
        clientId: client2._id,
        assignedAdminId: admin._id,
        adminNotes: 'BBMP Deputy Conservator of Forests issued stop-work notice and inspection conducted.',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: client2._id,
            changedByName: client2.name,
            notes: 'Citizen alert with photographic evidence.',
            changedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'In Progress',
            changedBy: admin._id,
            changedByName: admin.name,
            notes: 'Forest Cell officer dispatched to verify tree cutting permit.',
            changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
          }
        ]
      },
      {
        reportId: 'ECO-2026-0008-2940',
        title: 'Damaged Guard Rails and Open Junction Box at Public Park',
        description: 'Broken metal fencing leaving exposed rusted edges near children play area, with open electrical conduit wire box near walking track.',
        category: 'Damaged Public Property',
        imageUrl: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80',
        city: 'Bengaluru',
        locality: 'Whitefield',
        address: 'Inner Circle Park, Whitefield Main Road',
        latitude: 12.9698,
        longitude: 77.7499,
        severity: 'Medium',
        status: 'Submitted',
        clientId: client2._id,
        createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: client2._id,
            changedByName: client2.name,
            notes: 'Citizen submission.',
            changedAt: new Date(Date.now() - 8 * 60 * 60 * 1000)
          }
        ]
      }
    ];

    const insertedReports = await Report.insertMany(sampleReports);

    await Notification.create([
      {
        userId: client1._id,
        title: 'Action Update: Indiranagar Garbage Clearance',
        message: 'Your report "Overflowing Garbage Blackspot along 100 Feet Road" (ECO-2026-0001-8371) is in progress. BBMP compactor crew is active on site.',
        reportId: insertedReports[0]._id,
        isRead: false,
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000)
      },
      {
        userId: client1._id,
        title: 'Report Received by BBMP Portal',
        message: 'Your report "Missing Stormwater Drain Slab near Bus Stop" (ECO-2026-0005-7719) has been received for ward engineering review.',
        reportId: insertedReports[4]._id,
        isRead: true,
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
      },
      {
        userId: client2._id,
        title: 'Issue Resolved: Malleshwaram 8th Cross',
        message: 'The report "Broken BWSSB Water Supply Main Flooding 8th Cross" (ECO-2026-0004-3382) has been verified and resolved by BWSSB maintenance.',
        reportId: insertedReports[3]._id,
        isRead: false,
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000)
      }
    ]);

    await RewardTransaction.insertMany([
      {
        userId: client1._id,
        type: 'EARN_REPORT',
        points: 50,
        title: 'Report Submitted (ECO-2026-0006-6124)',
        description: 'Earned +50 EcoPoints for reporting streetlights outage in Jayanagar.',
        category: 'Points Earned',
        reportId: insertedReports[5]._id,
        status: 'Completed',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      },
      {
        userId: client1._id,
        type: 'EARN_RESOLVED',
        points: 100,
        title: 'Issue Resolved Bonus (ECO-2026-0006-6124)',
        description: 'Earned +100 bonus EcoPoints after BESCOM restored 5th Main streetlights.',
        category: 'Points Earned',
        reportId: insertedReports[5]._id,
        status: 'Completed',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        userId: client1._id,
        type: 'EARN_REPORT',
        points: 50,
        title: 'Report Submitted (ECO-2026-0001-8371)',
        description: 'Earned +50 EcoPoints for reporting garbage blackspot in Indiranagar.',
        category: 'Points Earned',
        reportId: insertedReports[0]._id,
        status: 'Completed',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        userId: client1._id,
        type: 'PLANT_TREE',
        points: -150,
        title: 'Planted 1 Honge (Pongamia) Sapling',
        description: 'Sponsored in the name of Kavitha Ramesh under Bengaluru Urban Canopy Drive.',
        partnerName: 'Bengaluru Green Canopy Drive',
        locality: 'Jayanagar 4th Block Neighbourhood Park',
        couponCode: 'TREE-BLR-408192',
        voucherValue: '1 Native Sapling',
        category: 'Tree Planting',
        status: 'Completed',
        createdAt: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000)
      },
      {
        userId: client2._id,
        type: 'EARN_REPORT',
        points: 50,
        title: 'Report Submitted (ECO-2026-0004-3382)',
        description: 'Earned +50 EcoPoints for reporting water supply main rupture in Malleshwaram.',
        category: 'Points Earned',
        reportId: insertedReports[3]._id,
        status: 'Completed',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        userId: client2._id,
        type: 'EARN_RESOLVED',
        points: 100,
        title: 'Issue Resolved Bonus (ECO-2026-0004-3382)',
        description: 'Earned +100 bonus EcoPoints after BWSSB resolved water pipeline leakage.',
        category: 'Points Earned',
        reportId: insertedReports[3]._id,
        status: 'Completed',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      }
    ]);

    console.log('Bengaluru civic seed data initialized successfully.');
  } catch (error) {
    console.error('Error in seedInitialDataIfEmpty:', error.message);
  }
};

// If run directly from CLI
if (require.main === module) {
  require('dotenv').config();
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to run the destructive demo seed in production.');
    process.exitCode = 1;
    return;
  }

  const { connectDB } = require('../config/db');
  (async () => {
    await connectDB();
    await User.deleteMany({});
    await Report.deleteMany({});
    await Notification.deleteMany({});
    await RewardTransaction.deleteMany({});
    await seedInitialDataIfEmpty();
    process.exit(0);
  })();
}

module.exports = { seedInitialDataIfEmpty };
