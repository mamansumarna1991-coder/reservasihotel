import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Create default admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@example.com',
      name: 'Administrator',
      password: adminPassword,
      role: 'ADMIN'
    }
  })
  console.log('✅ Created admin user:', admin.username)

  // Create default maker user
  const makerPassword = await bcrypt.hash('maker123', 10)
  const maker = await prisma.user.upsert({
    where: { username: 'maker' },
    update: {},
    create: {
      username: 'maker',
      email: 'maker@example.com',
      name: 'Pengguna Jasa',
      password: makerPassword,
      role: 'MAKER'
    }
  })
  console.log('✅ Created maker user:', maker.username)

  // Create sample services
  const services = [
    {
      name: 'ATV Program',
      description: 'ATV Adventure Program',
      price: 125000,
      duration: 120
    },
    {
      name: 'Offroad Program',
      description: 'Offroad Adventure Program',
      price: 300000,
      duration: 180
    },
    {
      name: 'Fun Games Program',
      description: 'Fun Games and Team Building',
      price: 120000,
      duration: 90
    },
    {
      name: 'River Tubing Only',
      description: 'River Tubing Adventure',
      price: 75000,
      duration: 60
    },
    {
      name: 'Rafting Only',
      description: 'Rafting Adventure',
      price: 85000,
      duration: 240
    },
    {
      name: 'Paket 250K',
      description: 'Outdoor Activity Package',
      price: 250000,
      duration: 120
    },
    {
      name: 'Paket 300K',
      description: 'Area outdoor untuk acara besar',
      price: 300000,
      duration: 360
    },
    {
      name: 'Paket 400K',
      description: 'Outdoor Activity Package',
      price: 400000,
      duration: 120
    },
    {
      name: 'Paket Menginap Glamping',
      description: 'Minimum 20 Org',
      price: 400000,
      duration: 180
    },
    {
      name: 'Paket Menginap Villa',
      description: 'Ruang training dengan fasilitas lengkap',
      price: 450000,
      duration: 240
    },
    {
      name: 'Radiance Glamping',
      description: 'Glamping Type 4 Org',
      price: 560000,
      duration: 300
    },
    {
      name: 'Villa Elysium',
      description: 'Elysium kapasitas 6 Orang',
      price: 1500000,
      duration: 240
    },
    {
      name: 'Content Writing',
      description: 'Professional content writing for websites and marketing',
      price: 200,
      duration: 120
    },
    {
      name: 'Logo Design',
      description: 'Professional logo and brand identity design',
      price: 300,
      duration: 240
    },
    {
      name: 'Photography Service',
      description: 'Professional photography for events and portraits',
      price: 500,
      duration: 120
    },
    {
      name: 'Videography Service',
      description: 'Professional video recording and editing',
      price: 800,
      duration: 180
    },
    {
      name: 'Web Design',
      description: 'Custom website design and development',
      price: 1500,
      duration: 480
    }
  ]

  for (const service of services) {
    await prisma.service.upsert({
      where: { name: service.name },
      update: {},
      create: service
    })
  }
  console.log('✅ Created', services.length, 'services')

  // Get all services first
  const allServices = await prisma.service.findMany()
  console.log('📋 Found', allServices.length, 'services')

  // Create sample bookings with valid service IDs
  const sampleBookings = [
    {
      userId: maker.id,
      serviceId: allServices[0]?.id || '1',
      serviceName: allServices[0]?.name || 'ATV Program',
      bookingDate: new Date('2025-12-20'),
      bookingTime: '10:00',
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      customerPhone: '+62812345678',
      address: 'Jakarta, Indonesia',
      status: 'PENDING',
      price: allServices[0]?.price || 125000
    },
    {
      userId: maker.id,
      serviceId: allServices[1]?.id || '2',
      serviceName: allServices[1]?.name || 'Offroad Program',
      bookingDate: new Date('2025-12-21'),
      bookingTime: '14:00',
      customerName: 'Jane Smith',
      customerEmail: 'jane@example.com',
      customerPhone: '+62823456789',
      address: 'Bandung, Indonesia',
      status: 'APPROVED',
      price: allServices[1]?.price || 300000
    }
  ]

  for (const booking of sampleBookings) {
    if (booking.serviceId) {
      await prisma.booking.create({
        data: booking
      })
    }
  }
  console.log('✅ Created', sampleBookings.length, 'sample bookings')

  console.log('🎉 Database seeding completed!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })