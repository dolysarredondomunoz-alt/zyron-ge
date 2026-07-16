import { Router } from 'express';
import prisma from '../lib/prisma';
import { createConversationWithMessage } from '../lib/conversations';
import { createFollowUp } from '../lib/followUps';
import { leadCreateData, leadInclude, leadUpdateData } from '../lib/leads';
import { conversionRateFromCounts, funnelFromCounts, leadStatusCounts } from '../lib/stats';
import { asyncHandler } from '../middleware/error';
import validate from '../middleware/validate';
import { conversationCreateSchema, followUpCreateSchema, leadSchema } from '../validation/schemas';

const router = Router();

router.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const [leads, customers, team, followUps, conversations, users, statusCounts] = await Promise.all([
      prisma.lead.findMany({
        orderBy: { createdAt: 'desc' },
        include: leadInclude,
      }),
      prisma.customer.findMany({
        orderBy: { createdAt: 'desc' },
        include: { lead: { select: { id: true, name: true, status: true } } },
      }),
      prisma.team.findMany({
        include: { memberships: { include: { user: { select: { id: true, name: true, role: true } } } } },
      }),
      prisma.followUp.findMany({
        orderBy: { nextAt: 'asc' },
        include: { lead: { select: { id: true, name: true, status: true } } },
      }),
      prisma.conversation.findMany({
        orderBy: { createdAt: 'desc' },
        include: { lead: { select: { id: true, name: true } }, messages: { orderBy: { createdAt: 'asc' } } },
      }),
      prisma.user.findMany({ select: { id: true, name: true, role: true, email: true } }),
      leadStatusCounts(),
    ]);

    const totals = {
      leads: leads.length,
      customers: customers.length,
      followUps: followUps.filter((item) => item.active).length,
      conversations: conversations.length,
      activeTeam: users.filter((user) => user.role !== 'ADMIN').length,
    };

    const reports = {
      conversionRate: conversionRateFromCounts(statusCounts),
      leadFunnel: funnelFromCounts(statusCounts, false),
    };

    res.json({
      overview: totals,
      leads,
      customers,
      team,
      followUps,
      conversations,
      users,
      reports,
      automations: [
        { id: 'welcome', name: 'Bienvenida automática', trigger: 'Lead nuevo', status: 'Activa' },
        { id: 'followup', name: 'Seguimiento de cierre', trigger: 'Lead interesado', status: 'Activa' },
      ],
      ai: {
        summary: 'El sistema detecta oportunidades de compra cuando un lead repite interés en productos y está en estado Interesado o Negociación.',
        recommendations: [
          'Priorizar leads con mayor score y cercanía a cerrar.',
          'Enviar seguimiento a los leads sin actividad reciente.',
        ],
      },
      config: {
        profile: {
          name: 'Administrador Zyron',
          role: 'ADMIN',
          email: 'admin@zyron.test',
        },
      },
    });
  })
);

router.post(
  '/leads',
  validate(leadSchema),
  asyncHandler(async (req, res) => {
    const lead = await prisma.lead.create({
      data: leadCreateData(req.body),
      include: leadInclude,
    });
    res.status(201).json(lead);
  })
);

router.put(
  '/leads/:id',
  validate(leadSchema),
  asyncHandler(async (req, res) => {
    const lead = await prisma.lead.update({
      where: { id: req.params.id },
      data: leadUpdateData(req.body),
      include: leadInclude,
    });
    res.json(lead);
  })
);

router.post(
  '/leads/:id/convert',
  asyncHandler(async (req, res) => {
    const lead = await prisma.lead.update({
      where: { id: req.params.id },
      data: {
        status: 'CLIENT',
        convertedAt: new Date(),
      },
    });

    const customer = await prisma.customer.create({
      data: {
        leadId: lead.id,
        name: req.body.name ?? lead.name ?? 'Cliente',
        phone: req.body.phone ?? lead.phone ?? null,
        email: req.body.email ?? lead.email ?? null,
      },
    });

    res.json({ lead, customer });
  })
);

router.post(
  '/follow-ups',
  validate(followUpCreateSchema),
  asyncHandler(async (req, res) => {
    const followUp = await createFollowUp(req.body);
    res.status(201).json(followUp);
  })
);

router.post(
  '/conversations',
  validate(conversationCreateSchema),
  asyncHandler(async (req, res) => {
    const conversation = await createConversationWithMessage(req.body);
    res.status(201).json(conversation);
  })
);

export default router;
