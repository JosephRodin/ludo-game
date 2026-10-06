import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { mockPaymentDetails, type PaymentStatus } from '../lib/payment'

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

  // Instructors
  const josephInstructor = await prisma.instructor.upsert({
    where: { name: 'Joseph Rodin' },
    update: {},
    create: {
      name: 'Joseph Rodin',
      photoUrl: '/images/site/joseph-headshot.jpeg',
      bio: 'Seattle-based psychotherapist and bodywork educator with decades of integrative practice experience, combining manual therapy and somatic movement education.',
      email: 'Joseph@josephrodin.com',
      credentials: 'LMHC · LMT · Trager® Instructor',
      sortOrder: 0,
    },
  })
  await prisma.instructor.upsert({
    where: { name: 'Michael Lear' },
    update: {},
    create: {
      name: 'Michael Lear',
      photoUrl: '/images/site/michael-lear.jpeg',
      bio: 'Internationally-recognized Trager® Practitioner, Tutor and Instructor, and Ashtanga Yoga Instructor with a client base spanning five continents.',
      credentials: 'Senior Trager® Practitioner & Instructor',
      sortOrder: 1,
    },
  })
  const rogerInstructor = await prisma.instructor.upsert({
    where: { name: 'Roger Tolle' },
    update: {},
    create: {
      name: 'Roger Tolle',
      photoUrl: null,
      bio: 'Teaches Trager® extensively throughout the US and Europe. Background in theater and movement, fifteen years as a professional dancer, extensive study with Dr. Milton Trager.',
      credentials: 'Trager® Practitioner since 1985',
      sortOrder: 2,
    },
  })
  console.log('✓ Instructors: Joseph Rodin, Michael Lear, Roger Tolle')

  // Testimonials
  const testimonials = [
    {
      name: 'Debi Kinsler Cavin',
      title: 'Seminar Participant',
      quote:
        "Extremely knowledgeable, very intuitive. Great working knowledge, excellent! Loved the hands-on and patience when I wasn't sure what I was doing.",
      sortOrder: 0,
    },
    {
      name: 'Joleen, LMP',
      title: 'Licensed Massage Practitioner',
      quote:
        'Great flow and speed between information and practice of technique. Appreciated his vast experience in bodywork. Excellent!',
      sortOrder: 1,
    },
    {
      name: 'Judy Hammer, LMP',
      title: 'Licensed Massage Practitioner',
      quote:
        "Unique, 10 out of 10. Rare to see such an integrative philosophy. I'll be checking into Joe's other classes.",
      sortOrder: 2,
    },
    {
      name: 'Barbra Helyn Heard',
      title: 'Lomi Lomi Instructor',
      quote: "I appreciate Joe's humbleness and his skill and wisdom.",
      sortOrder: 3,
    },
    {
      name: 'Caterina Gepina',
      title: 'Massage and Yoga Instructor',
      quote:
        'I thought the teacher had great strength in the field in which he was teaching and stuck well to the subject, answering questions without a biased view.',
      sortOrder: 4,
    },
    {
      name: 'Vincent Hood',
      title: 'Owner, Muscle Release Medical Massage Clinic',
      quote: "Casual and comfortable. Knows his material, understands what he's teaching.",
      sortOrder: 5,
    },
    {
      name: 'Carolyn Lenham',
      title: null,
      quote: 'Knowledgeable, funny, helpful. Loved his outlook and vibe.',
      sortOrder: 6,
    },
  ]
  for (const t of testimonials) {
    await prisma.testimonial.upsert({
      where: { name: t.name },
      update: {},
      create: { ...t, active: true },
    })
  }
  console.log('✓ Testimonials seeded (7)')

  // Condition pages (Manual Therapy "Conditions Treated" grid + detail pages)
  const conditionPages = [
    {
      name: 'Chronic Pain',
      slug: 'chronic-pain',
      description:
        "Persistent muscular and structural pain patterns that haven't responded to conventional treatment, addressed through neuromuscular re-education and skilled touch.",
      imageUrl: '/images/site/condition-chronic-pain.png',
      sortOrder: 0,
    },
    {
      name: 'Headaches & Migraines',
      slug: 'headaches-migraines',
      description:
        'Tension-related headaches and cervicogenic patterns arising from postural holding, jaw tension, and restricted movement in the neck and upper back.',
      imageUrl: '/images/site/condition-headaches-migraines.png',
      sortOrder: 1,
    },
    {
      name: 'TMJ Disorder',
      slug: 'tmj-disorder',
      description:
        'Jaw pain, clicking, and restricted movement associated with temporomandibular joint dysfunction, treated through intraoral and extraoral manual techniques.',
      imageUrl: '/images/site/condition-tmj-disorder.png',
      sortOrder: 2,
    },
    {
      name: 'Somatic and Personal Integration',
      slug: 'somatic-and-personal-integration',
      description:
        'Postural and movement patterns that create uneven load through the body, addressed through a combination of soft-tissue work and movement re-education.',
      imageUrl: '/images/site/condition-structural-imbalance.png',
      sortOrder: 3,
    },
  ]
  for (const c of conditionPages) {
    await prisma.conditionPage.upsert({ where: { slug: c.slug }, update: {}, create: c })
  }
  console.log('✓ Condition pages seeded (4)')

  // Site settings (singleton)
  await prisma.siteSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      heroVideoUrl: 'https://dpebvqfyr2z1tfoz.public.blob.vercel-storage.com/videos/hero-lectures.mp4',
    },
  })
  console.log('✓ Site settings seeded')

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
      instructorId: rogerInstructor.id,
      coverImageUrl: '/images/site/seminar-cover-milton-copper.jpeg',
      datesJson: JSON.stringify([
        { label: 'Weekend 1', start: 'April 17, 2026', end: 'April 19, 2026' },
        { label: 'Weekend 2', start: 'April 25, 2026', end: 'April 26, 2026' },
      ]),
      aboutCourse:
        'Trager Level 3 is the third step in the Trager® Certification pathway, designed for students working in the fields of massage therapy, physical therapy, somatic movement, and related healthcare disciplines. This course is structured across two consecutive weekends to allow for immersive practice and integration between sessions.\n\nTrager® work has become recognized as a highly effective neuromuscular approach to bodywork and somatic movement therapy, grounding practitioners in the principles of softness, weight, and effortless movement that form the heart of the method.',
      schedule:
        'Weekend 1: Friday April 17 – Sunday April 19, 2026 · 9:00 AM – 6:00 PM daily\nWeekend 2: Saturday April 25 – Sunday April 26, 2026 · 9:00 AM – 6:00 PM daily\nLocation details confirmed upon enrollment\nPrerequisite: Successful completion of Trager® Level 2',
      whatToBring:
        'Massage table (if available); tables also provided on-site\nComfortable, loose-fitting clothing that allows for movement\nNotebook and pen for reflective exercises\nWater bottle and light snacks for breaks',
      whatToWear:
        'Comfortable clothing you can both work in and receive bodywork in\nLoose layers recommended; the room temperature may vary\nNo jewelry that may interfere with hands-on practice',
      cancellationPolicy:
        'Cancellations made 30+ days before the event receive a full refund less a $25 processing fee. Cancellations within 14–29 days receive a 50% refund. No refunds within 14 days, but transfers to a future course date are available upon request.',
      ceInfo:
        'This seminar may qualify for CE credits for licensed massage therapists, physical therapists, and related professionals. NCBTMB-approved provider. Please contact us to confirm credit eligibility for your license type and state.',
      priceFrom: 150,
      priceTo: 995,
      galleryImagesJson: JSON.stringify([]),
    },
  })

  // createMany has no natural unique key to upsert on, so guard on count —
  // otherwise re-running the seed duplicates ticket options every time.
  if ((await prisma.ticketOption.count({ where: { seminarId: seminar1.id } })) === 0) {
    await prisma.ticketOption.createMany({
      data: [
        {
          seminarId: seminar1.id,
          name: 'Full Certification Package',
          description: 'Both weekends: complete Trager Level 3 course',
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
          description: 'Hold your spot; balance due 7 days before',
          price: 150,
          sortOrder: 3,
        },
      ],
    })
  }
  console.log('✓ Seminar 1: Trager® Level 3')

  // Seminar 2: Trager® Level 1 Tri Cities
  const seminar2 = await prisma.seminar.upsert({
    where: { slug: 'trager-level-1-tri-cities-2026' },
    update: {},
    create: {
      title: 'Trager® Level 1, Tri Cities, WA',
      slug: 'trager-level-1-tri-cities-2026',
      status: 'published',
      level: 'Level 1',
      category: 'trager',
      location: 'ABE Massage School, Richland, WA',
      instructorId: josephInstructor.id,
      coverImageUrl: '/images/site/seminar-cover-milton-copper.jpeg',
      datesJson: JSON.stringify([
        { label: 'Weekend 1', start: 'May 29, 2026', end: 'May 31, 2026' },
        { label: 'Weekend 2', start: 'June 26, 2026', end: 'June 28, 2026' },
      ]),
      aboutCourse:
        'Trager Level 1 is the foundational course in the Trager® Certification pathway. Trager® work is a highly effective neuromuscular approach to bodywork and somatic movement therapy, combining guided movement and skilled touch to help the body release patterns of tension and holding.\n\nThis course runs across two weekends (one in late May and one in late June), allowing participants to integrate and practice between sessions with clients and in their own bodies.',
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

  if ((await prisma.ticketOption.count({ where: { seminarId: seminar2.id } })) === 0) {
    await prisma.ticketOption.createMany({
      data: [
        {
          seminarId: seminar2.id,
          name: 'Full Certification Package',
          description: 'Both weekends: complete Level 1 course',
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
          description: 'Hold your spot; balance due 7 days before',
          price: 150,
          sortOrder: 3,
        },
      ],
    })
  }
  console.log('✓ Seminar 2: Trager® Level 1, Tri Cities')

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
      instructorId: josephInstructor.id,
      coverImageUrl: '/images/site/seminar-cover-milton-copper.jpeg',
      datesJson: JSON.stringify([
        { label: '4-Day Option', start: 'November 13, 2026', end: 'November 16, 2026' },
      ]),
      aboutCourse:
        'A workshop (2-day and 4-day options) exploring the somatic foundations of presence, touch, and movement: softness, weight, waves, connection. This course is open to licensed practitioners and movement educators at all levels.\n\nGrounded in the principles of Trager® work and somatic movement education, this workshop invites practitioners to deepen their embodied understanding of how the body communicates, responds, and transforms.',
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

  if ((await prisma.ticketOption.count({ where: { seminarId: seminar3.id } })) === 0) {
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
  }
  console.log('✓ Seminar 3: Somatic Foundations')

  // Coupons for Somatic Foundations. Ticket options are matched by sort order
  // (0 = 4-day, 1 = 2-day) so this keeps working if the ticket names change.
  const s3Tickets = await prisma.ticketOption.findMany({
    where: { seminarId: seminar3.id },
    orderBy: { sortOrder: 'asc' },
  })
  const fourDay = s3Tickets[0]
  const twoDay = s3Tickets[1]
  const couponSeeds = [
    { code: 'UB40', value: 40, ticket: twoDay, note: 'Prior Mentastics students (before 12/2022): 2-day' },
    { code: 'UB80', value: 80, ticket: twoDay, note: 'Prior Mentastics students (after 1/2023): 2-day' },
    { code: 'UB100', value: 100, ticket: fourDay, note: 'Prior Mentastics students (before 12/2022): 4-day' },
    { code: 'UB200', value: 200, ticket: fourDay, note: 'Prior Mentastics students (after 1/2023): 4-day' },
  ]
  for (const c of couponSeeds) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: {
        code: c.code,
        discountType: 'fixed',
        value: c.value,
        seminarIds: [seminar3.id],
        ticketOptionIds: [c.ticket.id],
        note: c.note,
      },
    })
  }
  console.log('✓ Coupons: UB40, UB80, UB100, UB200')

  // Registrations — mock/demo payment data (no live processor yet, see lib/payment.ts).
  // Guarded on one of the seed emails so re-running the seed doesn't create
  // duplicates; doesn't touch any pre-existing (e.g. real test) registrations.
  const seedRegistrationsExist = await prisma.registration.findFirst({
    where: { email: 'amanda.reyes@example.com' },
  })
  if (!seedRegistrationsExist) {
    const [s1Tickets, s2Tickets, s3Tickets] = await Promise.all([
      prisma.ticketOption.findMany({ where: { seminarId: seminar1.id }, orderBy: { sortOrder: 'asc' } }),
      prisma.ticketOption.findMany({ where: { seminarId: seminar2.id }, orderBy: { sortOrder: 'asc' } }),
      prisma.ticketOption.findMany({ where: { seminarId: seminar3.id }, orderBy: { sortOrder: 'asc' } }),
    ])

    const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000)

    const registrationsData: {
      seminarId: string
      ticketOptionId: string
      quantity: number
      totalAmount: number
      firstName: string
      lastName: string
      email: string
      phone: string
      address: string
      city: string
      state: string
      zip: string
      licenseType?: string
      stateLicense?: string
      createdAt: Date
      outcome: PaymentStatus
    }[] = [
      {
        seminarId: seminar1.id,
        ticketOptionId: s1Tickets[0].id,
        quantity: 1,
        totalAmount: s1Tickets[0].price,
        firstName: 'Amanda',
        lastName: 'Reyes',
        email: 'amanda.reyes@example.com',
        phone: '206-555-0142',
        address: '1420 Fremont Ave N',
        city: 'Seattle',
        state: 'WA',
        zip: '98103',
        licenseType: 'LMT',
        stateLicense: 'WA-MT60214',
        createdAt: daysAgo(10),
        outcome: 'paid',
      },
      {
        // Edge case: missing/pending payment — never charged.
        seminarId: seminar1.id,
        ticketOptionId: s1Tickets[3].id,
        quantity: 1,
        totalAmount: s1Tickets[3].price,
        firstName: 'Devon',
        lastName: 'Kessler',
        email: 'devon.kessler@example.com',
        phone: '253-555-0198',
        address: '882 6th Ave',
        city: 'Tacoma',
        state: 'WA',
        zip: '98402',
        licenseType: 'PT',
        createdAt: daysAgo(2),
        outcome: 'unpaid',
      },
      {
        seminarId: seminar1.id,
        ticketOptionId: s1Tickets[1].id,
        quantity: 2,
        totalAmount: s1Tickets[1].price * 2,
        firstName: 'Priya',
        lastName: 'Natarajan',
        email: 'priya.n@example.com',
        phone: '425-555-0177',
        address: '204 108th Ave NE',
        city: 'Bellevue',
        state: 'WA',
        zip: '98004',
        licenseType: 'LMT',
        stateLicense: 'WA-MT58821',
        createdAt: daysAgo(20),
        outcome: 'refunded',
      },
      {
        seminarId: seminar2.id,
        ticketOptionId: s2Tickets[0].id,
        quantity: 1,
        totalAmount: s2Tickets[0].price,
        firstName: 'Marcus',
        lastName: 'Whitfield',
        email: 'marcus.whitfield@example.com',
        phone: '509-555-0113',
        address: '1140 N Monroe St',
        city: 'Spokane',
        state: 'WA',
        zip: '99201',
        licenseType: 'LMT',
        stateLicense: 'WA-MT61190',
        createdAt: daysAgo(15),
        outcome: 'paid',
      },
      {
        // Edge case: failed payment attempt — no amount collected.
        seminarId: seminar2.id,
        ticketOptionId: s2Tickets[2].id,
        quantity: 1,
        totalAmount: s2Tickets[2].price,
        firstName: 'Elena',
        lastName: 'Voss',
        email: 'elena.voss@example.com',
        phone: '509-555-0166',
        address: '316 W Yakima Ave',
        city: 'Yakima',
        state: 'WA',
        zip: '98902',
        createdAt: daysAgo(5),
        outcome: 'failed',
      },
      {
        seminarId: seminar2.id,
        ticketOptionId: s2Tickets[3].id,
        quantity: 1,
        totalAmount: s2Tickets[3].price,
        firstName: 'Jordan',
        lastName: 'Blake',
        email: 'jordan.blake@example.com',
        phone: '360-555-0109',
        address: '77 Grand Ave',
        city: 'Bellingham',
        state: 'WA',
        zip: '98225',
        licenseType: 'PT',
        createdAt: daysAgo(1),
        outcome: 'unpaid',
      },
      {
        seminarId: seminar3.id,
        ticketOptionId: s3Tickets[0].id,
        quantity: 1,
        totalAmount: s3Tickets[0].price,
        firstName: 'Sofia',
        lastName: 'Marchetti',
        email: 'sofia.marchetti@example.com',
        phone: '206-555-0184',
        address: '512 15th Ave E',
        city: 'Seattle',
        state: 'WA',
        zip: '98112',
        licenseType: 'LMT',
        stateLicense: 'WA-MT59944',
        createdAt: daysAgo(8),
        outcome: 'paid',
      },
      {
        seminarId: seminar3.id,
        ticketOptionId: s3Tickets[1].id,
        quantity: 3,
        totalAmount: s3Tickets[1].price * 3,
        firstName: 'Owen',
        lastName: 'Park',
        email: 'owen.park@example.com',
        phone: '206-555-0155',
        address: '900 University St',
        city: 'Seattle',
        state: 'WA',
        zip: '98101',
        createdAt: daysAgo(3),
        outcome: 'failed',
      },
    ]

    for (const r of registrationsData) {
      const payment = mockPaymentDetails(r.totalAmount, r.createdAt, r.outcome)
      await prisma.registration.create({
        data: {
          seminarId: r.seminarId,
          ticketOptionId: r.ticketOptionId,
          quantity: r.quantity,
          totalAmount: r.totalAmount,
          firstName: r.firstName,
          lastName: r.lastName,
          email: r.email,
          phone: r.phone,
          address: r.address,
          city: r.city,
          state: r.state,
          zip: r.zip,
          licenseType: r.licenseType ?? null,
          stateLicense: r.stateLicense ?? null,
          createdAt: r.createdAt,
          paymentStatus: payment.paymentStatus,
          paymentDate: payment.paymentDate,
          paymentAmount: payment.paymentAmount,
          paymentMethod: payment.paymentMethod,
        },
      })
    }
    console.log(`✓ Registrations seeded (${registrationsData.length}) with mock payment data`)
  } else {
    console.log('✓ Registrations already exist — skipping (idempotent seed)')
  }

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
