import { Prisma } from '@prisma/client'
import prisma from './prisma'

export const followUpInclude = {
  lead: { select: { id: true, name: true, status: true } },
} as const

// Creación de seguimiento, compartida por /follow-ups y /crm
export async function createFollowUp(input: {
  leadId: string
  template?: string | null
  nextAt?: string | Date | null
  active?: boolean | null
  intervalDays?: number | null
}) {
  return prisma.followUp.create({
    data: {
      leadId: input.leadId,
      template: input.template ?? 'Seguimiento general',
      nextAt: input.nextAt ? new Date(input.nextAt) : new Date(),
      active: input.active ?? true,
      cadence: input.intervalDays
        ? ({ intervalDays: input.intervalDays } as Prisma.InputJsonValue)
        : undefined,
    },
    include: followUpInclude,
  })
}
