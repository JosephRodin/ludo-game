import prisma from '@/lib/prisma'

/**
 * Moves an instructor to `position` (1-based) among all instructors and
 * renumbers everyone else so sortOrder stays a gapless 1..N sequence.
 * Also self-heals any pre-existing duplicate/zero sortOrder values.
 */
export async function moveInstructorToPosition(instructorId: string, position: number) {
  await prisma.$transaction(async (tx) => {
    const rest = await tx.instructor.findMany({
      where: { id: { not: instructorId } },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: { id: true },
    })

    const ids = rest.map((i) => i.id)
    const clamped = Math.min(Math.max(Math.trunc(position) || 1, 1), ids.length + 1)
    ids.splice(clamped - 1, 0, instructorId)

    await Promise.all(
      ids.map((id, index) => tx.instructor.update({ where: { id }, data: { sortOrder: index + 1 } }))
    )
  })
}

/** Renumbers all instructors to a gapless 1..N sequence, preserving current relative order. */
export async function resequenceInstructors() {
  await prisma.$transaction(async (tx) => {
    const all = await tx.instructor.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: { id: true },
    })

    await Promise.all(
      all.map((inst, index) => tx.instructor.update({ where: { id: inst.id }, data: { sortOrder: index + 1 } }))
    )
  })
}
