import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Admin user
  const passwordHash = await bcrypt.hash('trainingroom2026', 12)
  await prisma.adminUser.upsert({
    where: { email: 'admin@josephrodin.com' },
    update: {},
    create: {
      email: 'admin@josephrodin.com',
      passwordHash,
    },
  })
  console.log('✓ Admin user created: admin@josephrodin.com / trainingroom2026')

  // Seminar 1: Trager® Level 3
  const seminar1 = await prisma.seminar.upsert({
    where: { slug: 'trager-level-3-seattle-2026' },
    update: {},
    create: {
      title: 'Trager® Level 3',
      slug: 'trager-level-3-seattle-2026',
      status: 'published',
      level: 'Level 3',
      category: 'trager',
      location: 'Seattle, WA',
      instructor: 'Roger Tolle',
      datesJson: JSON.stringify([
        { label: 'Weekend 1', start: 'April 17, 2026', end: 'April 19, 2026' },
        { label: 'Weekend 2', start: 'April 25, 2026', end: 'April 26, 2026' },
      ]),
      aboutCourse:
        'Trager Level 3 is the third step in the Trager® Certification pathway, designed for students working in the fields of massage therapy, physical therapy, somatic movement, and related healthcare disciplines. This course is structured across two consecutive weekends to allow for immersive practice and integration between sessions.\n\nTrager® work has become recognized as a highly effective neuromuscular approach to bodywork and somatic movement therapy — grounding practitioners in the principles of softness, weight, and effortless movement that form the heart of the method.',
      schedule:
        'Weekend 1: Friday April 17 – Sunday April 19, 2026 · 9:00 AM – 6:00 PM daily\nWeekend 2: Saturday April 25 – Sunday April 26, 2026 · 9:00 AM – 6:00 PM daily\nLocation details confirmed upon enrollment\nPrerequisite: Successful completion of Trager® Level 2',
      whatToBring:
        'Massage table (if available) — tables also provided on-site\nComfortable, loose-fitting clothing that allows for movement\nNotebook and pen for reflective exercises\nWater bottle and light snacks for breaks',
      whatToWear:
        'Comfortable clothing you can both work in and receive bodywork in\nLoose layers recommended — the room temperature may vary\nNo jewelry that may interfere with hands-on practice',
      cancellationPolicy:
        'Cancellations made 30+ days before the event receive a full refund less a $25 processing fee. Cancellations within 14–29 days receive a 50% refund. No refunds within 14 days, but transfers to a future course date are available upon request.',
      ceInfo:
        'This seminar may qualify for CE credits for licensed massage therapists, physical therapists, and related professionals. NCBTMB-approved provider. Please contact us to confirm credit eligibility for your license type and state.',
      priceFrom: 150,
      priceTo: 995,
      galleryImagesJson: JSON.stringify([]),
    },
  })

  await prisma.ticketOption.createMany({
    data: [
      {
        seminarId: seminar1.id,
        name: 'Full Certification Package',
        description: 'Both weekends — complete Trager Level 3 course',
        price: 995,
        sortOrder: 0,
      },
      {
        seminarId: seminar1.id,
        name: 'Weekend 1 Only',
        description: 'April 17–19 · 3-day session',
        price: 550,
        seatsAvailable: 3,
        sortOrder: 1,
      },
      {
        seminarId: seminar1.id,
        name: 'Weekend 2 Only',
        description: 'April 25–26 · 2-day session',
        price: 495,
        sortOrder: 2,
      },
      {
        seminarId: seminar1.id,
        name: 'Deposit to Reserve Seat',
        description: 'Hold your spot — balance due 7 days before',
        price: 150,
        sortOrder: 3,
      },
    ],
  })
  console.log('✓ Seminar 1: Trager® Level 3')

  // Seminar 2: Trager® Level 1 Tri Cities
  const seminar2 = await prisma.seminar.upsert({
    where: { slug: 'trager-level-1-tri-cities-2026' },
    update: {},
    create: {
      title: 'Trager® Level 1 — Tri Cities, WA',
      slug: 'trager-level-1-tri-cities-2026',
      status: 'published',
      level: 'Level 1',
      category: 'trager',
      location: 'ABE Massage School, Richland, WA',
      instructor: 'Joseph Rodin',
      datesJson: JSON.stringify([
        { label: 'Weekend 1', start: 'May 29, 2026', end: 'May 31, 2026' },
        { label: 'Weekend 2', start: 'June 26, 2026', end: 'June 28, 2026' },
      ]),
      aboutCourse:
        'Trager Level 1 is the foundational course in the Trager® Certification pathway. Trager® work is a highly effective neuromuscular approach to bodywork and somatic movement therapy, combining guided movement and skilled touch to help the body release patterns of tension and holding.\n\nThis course runs across two weekends — one in late May and one in late June — allowing participants to integrate and practice between sessions with clients and in their own bodies.',
      schedule:
        'Weekend 1: Thursday May 29 – Saturday May 31, 2026 · 9:00 AM – 6:00 PM daily\nWeekend 2: Friday June 26 – Sunday June 28, 2026 · 9:00 AM – 6:00 PM daily\nVenue: ABE Massage School, 621 The Parkway, Richland, WA\nNo prerequisites required for Level 1',
      whatToBring:
        'Massage table if available (tables also provided on-site)\nComfortable, loose-fitting clothing\nNotebook and pen for reflection exercises\nWater bottle and light snacks',
      cancellationPolicy:
        'Cancellations made 30+ days before the event receive a full refund less a $25 processing fee. Cancellations within 14–29 days receive a 50% refund. No refunds within 14 days, but transfers to a future course date are available.',
      ceInfo:
        'CE credits available for licensed massage therapists and related professionals. NCBTMB-approved provider. Contact us to confirm eligibility for your license type and state board.',
      priceFrom: 150,
      priceTo: 1345,
      galleryImagesJson: JSON.stringify([]),
    },
  })

  await prisma.ticketOption.createMany({
    data: [
      {
        seminarId: seminar2.id,
        name: 'Full Certification Package',
        description: 'Both weekends — complete Level 1 course',
        price: 1345,
        sortOrder: 0,
      },
      {
        seminarId: seminar2.id,
        name: 'Weekend 1 Only',
        description: 'May 29–31 · 3-day session',
        price: 750,
        sortOrder: 1,
      },
      {
        seminarId: seminar2.id,
        name: 'Weekend 2 Only',
        description: 'June 26–28 · 3-day session',
        price: 695,
        sortOrder: 2,
      },
      {
        seminarId: seminar2.id,
        name: 'Deposit to Reserve Seat',
        description: 'Hold your spot — balance due 7 days before',
        price: 150,
        sortOrder: 3,
      },
    ],
  })
  console.log('✓ Seminar 2: Trager® Level 1 — Tri Cities')

  // Seminar 3: Somatic Foundations
  const seminar3 = await prisma.seminar.upsert({
    where: { slug: 'somatic-foundations-seattle-nov-2026' },
    update: {},
    create: {
      title: 'Somatic Foundations of Presence, Touch & Movement',
      slug: 'somatic-foundations-seattle-nov-2026',
      status: 'published',
      level: 'Open',
      category: 'somatic',
      location: 'Phinney Neighborhood Center, Seattle',
      instructor: 'Joseph Rodin',
      datesJson: JSON.stringify([
        { label: '4-Day Option', start: 'November 13, 2026', end: 'November 16, 2026' },
      ]),
      aboutCourse:
        'A workshop (2-day and 4-day options) exploring the somatic foundations of presence, touch, and movement — softness, weight, waves, connection. This course is open to licensed practitioners and movement educators at all levels.\n\nGrounded in the principles of Trager® work and somatic movement education, this workshop invites practitioners to deepen their embodied understanding of how the body communicates, responds, and transforms.',
      schedule:
        '4-Day Option: November 13–16, 2026 · 9:00 AM – 5:30 PM daily\n2-Day Option: November 15–16, 2026 · 9:00 AM – 5:30 PM daily\nVenue: Phinney Neighborhood Center, 6532 Phinney Ave N, Seattle, WA',
      whatToBring:
        'Comfortable, loose-fitting clothing for movement\nYoga mat or blanket (optional)\nNotebook and pen\nWater bottle',
      cancellationPolicy:
        'Cancellations made 30+ days before the event receive a full refund less a $25 processing fee. Cancellations within 14–29 days receive a 50% refund. No refunds within 14 days.',
      ceInfo:
        'CE credits may be available for licensed massage therapists. Contact us to confirm eligibility for your license type.',
      priceFrom: 350,
      priceTo: 495,
      galleryImagesJson: JSON.stringify([]),
    },
  })

  await prisma.ticketOption.createMany({
    data: [
      {
        seminarId: seminar3.id,
        name: '4-Day Workshop',
        description: 'November 13–16 · Full immersive experience',
        price: 495,
        sortOrder: 0,
      },
      {
        seminarId: seminar3.id,
        name: '2-Day Workshop',
        description: 'November 15–16 · Weekend session',
        price: 350,
        sortOrder: 1,
      },
    ],
  })
  console.log('✓ Seminar 3: Somatic Foundations')

  console.log('\n✅ Seeding complete!')
  console.log('\nAdmin credentials:')
  console.log('  Email:    admin@josephrodin.com')
  console.log('  Password: trainingroom2026')
  console.log('\nAccess the dashboard at: http://localhost:3000/login')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
