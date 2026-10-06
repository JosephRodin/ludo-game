// Saves a workshop's ticket options WITHOUT recreating them. Ticket option IDs
// are referenced by registrations and by coupon restrictions, so existing rows
// are updated in place (matched by id) instead of being deleted and re-created.
import type { Prisma } from '@prisma/client'

export interface TicketInput {
  id?: string | null
  name: string
  description?: string | null
  price: number | string
  seatsAvailable?: number | string | null
}

export class TicketRemovalError extends Error {}

export async function syncTicketOptions(tx: Prisma.TransactionClient, seminarId: string, tickets: TicketInput[]) {
  const existing = await tx.ticketOption.findMany({
    where: { seminarId },
    include: { _count: { select: { registrations: true } } },
  })
  const keptIds = new Set(tickets.map((t) => t.id).filter((id): id is string => !!id && existing.some((e) => e.id === id)))

  // Removing a ticket that people have registered with would orphan those
  // registrations, so refuse it.
  for (const e of existing) {
    if (!keptIds.has(e.id) && e._count.registrations > 0) {
      throw new TicketRemovalError(
        `"${e.name}" has ${e._count.registrations} registration${e._count.registrations === 1 ? '' : 's'} and cannot be removed. Edit it instead, or set its seats to 0.`
      )
    }
  }
  await tx.ticketOption.deleteMany({
    where: { seminarId, id: { notIn: Array.from(keptIds) } },
  })

  for (const [i, t] of tickets.entries()) {
    const data = {
      name: t.name,
      description: t.description ? t.description : null,
      price: Number(t.price),
      seatsAvailable: t.seatsAvailable === '' || t.seatsAvailable == null ? null : Number(t.seatsAvailable),
      sortOrder: i,
    }
    if (t.id && keptIds.has(t.id)) {
      await tx.ticketOption.update({ where: { id: t.id }, data })
    } else {
      await tx.ticketOption.create({ data: { ...data, seminarId } })
    }
  }
}
