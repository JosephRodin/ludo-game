// Applies the revised content for the two November 2026 workshops (copied from
// the josephrodin.com class pages) to whichever database DATABASE_URL points at.
//
//   npx tsx scripts/apply-workshop-content.ts
//
// Safe to re-run: it updates Somatic Foundations in place (keeping its ticket
// options and registrations) and updates/creates Power of the Pelvis. Run it
// against the live database only when deploying, after the matching code and
// roger-tolle-workshop.jpg (the card image) are live.
//
// The "About" text uses the light formatting in lib/richText.tsx:
// **bold**, _italic_, [link](url), and a single newline for a line break.
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const COVER = '/images/site/roger-tolle-workshop.jpg'
const LOCATION = 'Hampton Inn and Suites Northgate, 9550 1st Ave NE, Seattle, WA 98115'
const ROGER_BIO =
  'As a Trager Practitioner since 1985, Roger has worked with over 30,000 clients. His background includes a B.A. in Theater/Movement, and 15 years as a professional modern dancer. He’s studied extensively with Dr. Milton Trager and other somatic pioneers and methods in the field of somatic movement education including Continuum, Aston Patterning, Body Mind Centering, and Gyrotonics. He was awarded the title of “Master Somatic Movement Educator and Therapist” by the International Somatic Movement Education and Therapy Association (ISMETA).'

// Content is split across the detail page's existing sections: "About This
// Course" (paragraphs), "Course Schedule" (list items) and the CE box.
const INSTRUCTOR_PARAGRAPH = `**Instructor: Roger Tolle**\n${ROGER_BIO}`

// The detail page's top photo (the previous cover). The cover image above is
// only used for the workshop cards.
const DETAIL_PHOTO = '/images/site/seminar-touch-therapy-3.png'
// Power of the Pelvis: card and detail-page photo
const PELVIS_PHOTO = '/images/site/seminar-group-class-2.jpeg'

const SOMATIC_ABOUT = [
  '**This workshop** – 2 and 4 day options – delves into the somatic foundations of presence, touch, and movement, inviting participants to experience _Trager_ Somatic Therapy’s guiding principles of _softness, weight, waves, connection, play, pause, and authenticity. *Two day attendees attend Thursday and Friday._',
  '**Each workshop day** is 9:30-5:00pm, (9:30am-12:30pm & 2pm-5pm) with an hour and fifteen minutes for lunch. 24 NCBTMB he’s awarded for’s for 4 days and 12 NCBTMB ce’s awarded for two days. Each day includes 4 hours of mindful movement explorations and 2 hours of hands on application at the table.',
  '**Come explore** how our felt sense of movement changes the potency of our touch. This workshop is for anyone interested in deepening their relationship with touch and movement, in personal or professional settings. It’s open to anyone and fulfills the _Mentastics_ class requirement for _Trager_ certification.',
  '**Open to bodyworkers, movement practitioners, and anyone curious** about embodied connection, this workshop offers a nourishing space to refine your touch, heighten sensory awareness, and attune to the natural intelligence of your living body.',
  '**Investment:**\n2 days: $375 / 4 days: $695',
  '**Discount for prior mentastics students, before 12/2022:**\n$40 discount for 2 days of attendance: coupon code ub40\n$100 discount for 4 days of attendance: coupon code ub100',
  '**Discount for prior mentastics students, after 1/2023:**\n$80 discount for 2 days of attendance. coupon code ub80\n$200 discount for 4 days of attendance: coupon code ub200',
  '**Power of the Pelvis Workshop,** Monday, Nov 17th, 10am-5pm. Roger will be teaching this one day course, open to all, for $145.',
  '**Discount for Power of the Pelvis Workshop.**\nParticipants doing 4 days of Mentastics receive 50% off. Please sign up on [Power of Pelvis Page](/workshops/power-of-the-pelvis) after registering for this workshop.',
  '**Conference Style Weekend Offerings**: Tutorials, Trades, and Professional Trager Sessions available mornings, late afternoons, and evenings.',
  '**Location: Hampton Inn and Suites in Northgate – Seattle, WA.** Walk to/from Light Rail (which services airport). Discounted rooms available for $139, mention _Trager Workshop_ or use this link for discount when making reservations online.',
  INSTRUCTOR_PARAGRAPH,
].join('\n\n')

const SOMATIC_SCHEDULE = [
  'November 12 @ 9:30 am - November 15 @ 5:00 pm',
  'Venue: Hampton Inn and Suites Northgate, 9550 1st Ave NE, Seattle, WA 98115',
].join('\n')

const PELVIS_ABOUT = [
  'Using _Trager_ principles of _Somatic Therapy_, we focus on how the pelvis, and its associated energies of grounding, sensuality and balance, provides the roots for graceful movement and flowering of consciousness. Emphasis is placed on staying present, and developing fluidity through gentle rhythmic motion. Participants are guided in opening, strengthening and balancing the pelvis through a combination of personal movement explorations, and partner games both on and off the tables.',
  'Class Objectives\n• To learn how to release tension, reduce stress, and build support in the lower body.\n• To palpate and assist freer movement and fuller awareness in a partners’ feet, legs and hips.\n• To sense weight, groundedness, fluidity, balance, and freedom of movement in themselves, and in a supine partner.\n• To discover personal movement/awareness truths through open exploration.\n• To find connection, ease stress and access feelings of freedom and peace through simple movement explorations done with awareness.\n• To gain a basic understanding of some of the principles of Trager Movement Education and Mind/Body Integration.\n• To explore how these movement principles bring new depth and lightness to a bodywork practice.\n• Class has 4 hours of Hands-On work and 4 hours of movement exploration.',
  INSTRUCTOR_PARAGRAPH,
].join('\n\n')

const PELVIS_SCHEDULE = [
  'November 16 @ 10:00 am - 5:00 pm',
  'Venue: Hampton Inn and Suites Northgate, 9550 1st Ave NE, Seattle, WA 98115',
].join('\n')

async function main() {
  const roger = await prisma.instructor.upsert({
    where: { name: 'Roger Tolle' },
    update: { bio: ROGER_BIO },
    create: { name: 'Roger Tolle', bio: ROGER_BIO, credentials: 'Trager® Practitioner since 1985' },
  })

  const somatic = await prisma.seminar.findUnique({
    where: { slug: 'somatic-foundations-seattle-nov-2026' },
    include: { ticketOptions: { orderBy: { sortOrder: 'asc' } } },
  })
  if (!somatic) throw new Error('Somatic Foundations workshop not found')

  await prisma.seminar.update({
    where: { id: somatic.id },
    data: {
      title: 'Somatic Foundations of Presence, Touch, and Movement',
      location: LOCATION,
      instructorId: roger.id,
      coverImageUrl: DETAIL_PHOTO,
      category: 'somatic',
      level: 'Open',
      datesJson: JSON.stringify([
        { label: '4-Day Option', start: 'November 12 @ 9:30 am', end: 'November 15 @ 5:00 pm' },
      ]),
      aboutCourse: SOMATIC_ABOUT,
      schedule: SOMATIC_SCHEDULE,
      galleryImagesJson: JSON.stringify([DETAIL_PHOTO]),
      whatToBring: null,
      whatToWear: null,
      cancellationPolicy: null,
      ceInfo: null,
      organizer: 'Roger Tolle',
      classCategories: 'Mentastics, Trager',
      priceFrom: 375,
      priceTo: 695,
    },
  })
  // Ticket options are matched by sort order (0 = 4-day, 1 = 2-day).
  await prisma.ticketOption.update({
    where: { id: somatic.ticketOptions[0].id },
    data: { name: '4 Day Somatic Foundations', description: null, price: 695 },
  })
  await prisma.ticketOption.update({
    where: { id: somatic.ticketOptions[1].id },
    data: { name: '2 Days Somatic Foundations', description: null, price: 375 },
  })

  const pelvisData = {
    title: 'Power of the Pelvis',
    status: 'published',
    level: 'Open',
    category: 'somatic',
    location: LOCATION,
    instructorId: roger.id,
    coverImageUrl: PELVIS_PHOTO,
    datesJson: JSON.stringify([
      { label: '', start: 'November 16 @ 10:00 am', end: '5:00 pm' },
    ]),
    aboutCourse: PELVIS_ABOUT,
    schedule: PELVIS_SCHEDULE,
    organizer: 'Joseph Rodin',
    galleryImagesJson: JSON.stringify([PELVIS_PHOTO]),
    priceFrom: 72.5,
    priceTo: 145,
  }
  const existing = await prisma.seminar.findUnique({ where: { slug: 'power-of-the-pelvis' } })
  if (existing) {
    await prisma.seminar.update({ where: { id: existing.id }, data: pelvisData })
  } else {
    await prisma.seminar.create({
      data: {
        ...pelvisData,
        slug: 'power-of-the-pelvis',
        ticketOptions: {
          create: [
            { name: '1 Reg. Power of the Pelvis', price: 145, sortOrder: 0 },
            { name: "Half Price for Mentastics (4 days) Attendee's", price: 72.5, sortOrder: 1 },
          ],
        },
      },
    })
  }
  console.log('✓ Workshop content applied')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
