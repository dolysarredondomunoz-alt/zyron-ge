import { Router } from 'express'
import prisma from '../lib/prisma'
import { createFollowUp, followUpInclude } from '../lib/followUps'
import { asyncHandler } from '../middleware/error'
import validate from '../middleware/validate'
import { followUpCreateSchema, followUpUpdateSchema } from '../validation/schemas'

const router = Router()

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const followUps = await prisma.followUp.findMany({
      orderBy: { nextAt: 'asc' },
      include: followUpInclude,
    })
    res.json(followUps)
  })
)

router.post(
  '/',
  validate(followUpCreateSchema),
  asyncHandler(async (req, res) => {
    const followUp = await createFollowUp(req.body)
    res.status(201).json(followUp)
  })
)

router.put(
  '/:id',
  validate(followUpUpdateSchema),
  asyncHandler(async (req, res) => {
    const followUp = await prisma.followUp.update({
      where: { id: req.params.id },
      data: {
        template: req.body.template ?? undefined,
        nextAt: req.body.nextAt ? new Date(req.body.nextAt) : undefined,
        active: req.body.active ?? undefined,
      },
      include: followUpInclude,
    })
    res.json(followUp)
  })
)

export default router
