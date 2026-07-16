import { Router } from 'express';
import prisma from '../lib/prisma';
import { buildTrend, conversionRateFromCounts, funnelFromCounts, leadStatusCounts, totalFromCounts } from '../lib/stats';
import { asyncHandler } from '../middleware/error';

const router = Router();

function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfLastDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() - days);
  d.setHours(0, 0, 0, 0);
  return d;
}

router.get(
  '/overview',
  asyncHandler(async (_req, res) => {
  const now = new Date();
  const todayStart = startOfDay(now);
  const sevenDaysAgo = startOfLastDays(now, 6);
  const thirtyDaysAgo = startOfLastDays(now, 29);

  const [
    statusCounts,
    leadsNewToday,
    customerCount,
    activeTeamCount,
    conversationCount,
    pendingFollowUpsCount,
    recentLeads,
    recentCustomers,
    recentConversations,
    recentFollowUps,
    leadsWithoutFollowUp,
    overdueFollowUps,
    pendingConversations,
    leadsInPeriod,
  ] = await Promise.all([
    leadStatusCounts(),
    prisma.lead.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.customer.count(),
    prisma.user.count({ where: { role: { not: 'ADMIN' } } }),
    prisma.conversation.count(),
    prisma.followUp.count({ where: { active: true, nextAt: { lte: now } } }),
    prisma.lead.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, status: true, createdAt: true, assignedTo: { select: { name: true } } },
    }),
    prisma.customer.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, createdAt: true },
    }),
    prisma.conversation.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { lead: { select: { name: true } } },
    }),
    prisma.followUp.findMany({
      take: 5,
      orderBy: { nextAt: 'asc' },
      include: { lead: { select: { name: true } } },
    }),
    prisma.lead.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      where: {
        followUps: { none: {} },
        status: { notIn: ['CLIENT', 'LOST'] },
      },
      select: { id: true, name: true, status: true, createdAt: true },
    }),
    prisma.followUp.findMany({
      take: 5,
      where: { active: true, nextAt: { lt: now } },
      include: { lead: { select: { name: true } } },
      orderBy: { nextAt: 'asc' },
    }),
    prisma.conversation.findMany({
      take: 5,
      where: { status: 'OPEN' },
      orderBy: { createdAt: 'asc' },
      include: { lead: { select: { name: true } } },
    }),
    prisma.lead.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const totalLeads = totalFromCounts(statusCounts);
  const trend = buildTrend(leadsInPeriod);
  const funnel = funnelFromCounts(statusCounts);
  const conversionRate = conversionRateFromCounts(statusCounts);

  const weeklyGrowth = trend.filter((item) => item.date >= sevenDaysAgo.toISOString().slice(0, 10));

  res.json({
    kpis: {
      leadsTotal: totalLeads,
      leadsNewToday,
      customers: customerCount,
      activeTeam: activeTeamCount,
      conversations: conversationCount,
      pendingFollowUps: pendingFollowUpsCount,
    },
    charts: {
      conversionRate,
      growth: weeklyGrowth,
      funnel,
    },
    recentActivity: {
      recentLeads,
      recentCustomers,
      recentConversations,
      recentFollowUps,
    },
    alerts: {
      leadsWithoutFollowUp,
      overdueFollowUps,
      pendingConversations,
    },
  });
  })
);

export default router;
