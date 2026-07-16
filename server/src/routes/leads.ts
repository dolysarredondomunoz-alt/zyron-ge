import { Router } from 'express'
import prisma from '../lib/prisma'
import { leadCreateData, leadInclude, leadUpdateData } from '../lib/leads'
import { asyncHandler } from '../middleware/error'
import validate from '../middleware/validate'
import { leadSchema } from '../validation/schemas'

const router = Router()

function serializeLead(lead: any) {
  return {
    ...lead,
    status: lead.status ?? 'NEW',
    priority: lead.priority ?? 0,
    lastActivity: lead.activities?.[0] ?? null,
    lastConversation: lead.conversations?.[0]
      ? { ...lead.conversations[0], lastMessageAt: lead.conversations[0].lastMessageAt ?? null }
      : null,
    followUpCount: lead.followUps?.length ?? 0,
  };
}

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        ...leadInclude,
        activities: { orderBy: { createdAt: 'desc' }, take: 1, include: { user: { select: { id: true, name: true } } } },
        conversations: { orderBy: { createdAt: 'desc' }, take: 1, include: { messages: { orderBy: { createdAt: 'desc' }, take: 1 } } },
        followUps: { where: { active: true }, orderBy: { nextAt: 'asc' } },
      },
    });

    res.json(leads.map(serializeLead));
  })
);

router.post(
  '/',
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
  '/:id',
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

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.lead.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);

export default router;
