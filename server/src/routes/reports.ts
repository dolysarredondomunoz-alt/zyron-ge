import { Router } from 'express'
import prisma from '../lib/prisma'
import { buildTrend, conversionRateFromCounts, funnelFromCounts, leadStatusCounts, totalFromCounts } from '../lib/stats'
import { asyncHandler } from '../middleware/error'

const router = Router()

router.get(
  '/summary',
  asyncHandler(async (_req, res) => {
    const now = new Date()
    const thirtyDaysAgo = new Date(now)
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29)
    thirtyDaysAgo.setHours(0, 0, 0, 0)

    const [counts, customers, followUpsActive, followUpsOverdue, conversationsOpen, conversationsTotal, leadsByAdvisorRaw, users, leadsInPeriod] =
      await Promise.all([
        leadStatusCounts(),
        prisma.customer.count(),
        prisma.followUp.count({ where: { active: true } }),
        prisma.followUp.count({ where: { active: true, nextAt: { lt: now } } }),
        prisma.conversation.count({ where: { status: 'OPEN' } }),
        prisma.conversation.count(),
        prisma.lead.groupBy({ by: ['assignedToId'], _count: { _all: true } }),
        prisma.user.findMany({ select: { id: true, name: true, role: true } }),
        prisma.lead.findMany({
          where: { createdAt: { gte: thirtyDaysAgo } },
          select: { createdAt: true },
          orderBy: { createdAt: 'asc' },
        }),
      ])

    const usersById = new Map(users.map((user) => [user.id, user]))

    const leadsByAdvisor = leadsByAdvisorRaw
      .map((group) => ({
        advisorId: group.assignedToId,
        advisorName: group.assignedToId ? usersById.get(group.assignedToId)?.name ?? 'Usuario eliminado' : 'Sin asignar',
        count: group._count._all,
      }))
      .sort((a, b) => b.count - a.count)

    res.json({
      totals: {
        leads: totalFromCounts(counts),
        customers,
        followUpsActive,
        followUpsOverdue,
        conversationsOpen,
        conversationsTotal,
      },
      conversionRate: conversionRateFromCounts(counts),
      funnel: funnelFromCounts(counts),
      leadsByAdvisor,
      growth: buildTrend(leadsInPeriod),
    })
  })
)

export default router
