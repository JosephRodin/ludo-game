import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import prisma from '@/lib/prisma'
import { parseCustomSections, sanitizeCustomSectionsJson } from '@/lib/customSections'
import { syncTicketOptions, TicketRemovalError } from '@/lib/ticketOptions'
import { RichInline, RichText, stripRichText } from '@/lib/richText'

describe('custom sections', () => {
  it('parses valid sections and drops junk', () => {
    const json = JSON.stringify([
      { id: 'a', title: ' Accommodation ', style: 'box', body: 'Rooms are $139.' },
      { id: 'b', title: '', style: 'list', body: '' },
      { title: 'No id', style: 'weird', body: 'x' },
      'nonsense',
    ])
    const out = parseCustomSections(json)
    expect(out).toHaveLength(2)
    expect(out[0]).toEqual({ id: 'a', title: 'Accommodation', style: 'box', body: 'Rooms are $139.' })
    expect(out[1].style).toBe('text') // unknown style falls back to text
  })
  it('survives bad JSON', () => {
    expect(parseCustomSections('not json')).toEqual([])
    expect(parseCustomSections(null)).toEqual([])
    expect(parseCustomSections('{"a":1}')).toEqual([])
  })
  it('sanitizes on save', () => {
    const clean = JSON.parse(sanitizeCustomSectionsJson('[{"id":"x","title":"FAQ","style":"text","body":"Hi"},{"title":"","body":""}]'))
    expect(clean).toHaveLength(1)
  })
})

describe('rich text helpers', () => {
  it('exports renderers', () => {
    expect(typeof RichText).toBe('function')
    expect(typeof RichInline).toBe('function')
  })
  it('strips markers for excerpts', () => {
    expect(stripRichText('**Bold** and _italic_ with [a link](/x).\nNext line')).toBe('Bold and italic with a link. Next line')
  })
})

describe('ticket options keep their ids on save', () => {
  let seminarId = ''

  beforeAll(async () => {
    await prisma.$executeRawUnsafe('TRUNCATE TABLE "CouponRedemption", "Coupon", "Guest", "Registration" CASCADE')
    await prisma.ticketOption.deleteMany()
    await prisma.seminar.deleteMany()
    const s = await prisma.seminar.create({
      data: {
        title: 'Admin test',
        slug: 'admin-test',
        location: 'Seattle',
        ticketOptions: {
          create: [
            { name: '4 Day', price: 695, sortOrder: 0 },
            { name: '2 Days', price: 375, sortOrder: 1 },
          ],
        },
      },
      include: { ticketOptions: { orderBy: { sortOrder: 'asc' } } },
    })
    seminarId = s.id
  })

  afterAll(async () => {
    await prisma.$executeRawUnsafe('TRUNCATE TABLE "CouponRedemption", "Coupon", "Guest", "Registration" CASCADE')
    await prisma.ticketOption.deleteMany()
    await prisma.seminar.deleteMany()
    await prisma.$disconnect()
  })

  it('updates in place, adds new, removes unused, and keeps ids', async () => {
    const before = await prisma.ticketOption.findMany({ where: { seminarId }, orderBy: { sortOrder: 'asc' } })
    await prisma.$transaction((tx) =>
      syncTicketOptions(tx, seminarId, [
        { id: before[0].id, name: '4 Day (renamed)', price: 700, seatsAvailable: 10 },
        { name: 'Brand new', price: 50, seatsAvailable: '' }, // new row: no id
      ])
    )
    const after = await prisma.ticketOption.findMany({ where: { seminarId }, orderBy: { sortOrder: 'asc' } })
    expect(after).toHaveLength(2)
    expect(after[0].id).toBe(before[0].id) // same id => coupon restrictions + registrations survive
    expect(after[0]).toMatchObject({ name: '4 Day (renamed)', price: 700, seatsAvailable: 10, sortOrder: 0 })
    expect(after[1]).toMatchObject({ name: 'Brand new', price: 50, seatsAvailable: null, sortOrder: 1 })
    expect(after.some((t) => t.id === before[1].id)).toBe(false) // unused ticket removed
  })

  it('refuses to remove a ticket that has registrations', async () => {
    const [keep] = await prisma.ticketOption.findMany({ where: { seminarId }, orderBy: { sortOrder: 'asc' } })
    await prisma.registration.create({
      data: {
        seminarId,
        ticketOptionId: keep.id,
        totalAmount: 700,
        firstName: 'A',
        lastName: 'B',
        email: 'a@example.com',
        phone: '5550000000',
        address: '1 St',
        city: 'Seattle',
        state: 'WA',
        zip: '98101',
      },
    })
    await expect(
      prisma.$transaction((tx) => syncTicketOptions(tx, seminarId, [{ name: 'Only new', price: 10 }]))
    ).rejects.toBeInstanceOf(TicketRemovalError)
    // nothing was changed by the failed save
    expect(await prisma.ticketOption.count({ where: { seminarId } })).toBe(2)
  })
})
