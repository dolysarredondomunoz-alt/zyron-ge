import { Router } from 'express'
import prisma from '../lib/prisma'
import { asyncHandler } from '../middleware/error'
import validate from '../middleware/validate'
import { productSchema, productUpdateSchema } from '../validation/schemas'

const router = Router()

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const products = await prisma.product.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { items: true } } },
    })
    res.json(products)
  })
)

router.post(
  '/',
  validate(productSchema),
  asyncHandler(async (req, res) => {
    const product = await prisma.product.create({
      data: {
        sku: req.body.sku,
        name: req.body.name,
        description: req.body.description ?? null,
        price: req.body.price,
        active: req.body.active ?? true,
      },
    })
    res.status(201).json(product)
  })
)

router.put(
  '/:id',
  validate(productUpdateSchema),
  asyncHandler(async (req, res) => {
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        sku: req.body.sku ?? undefined,
        name: req.body.name ?? undefined,
        description: req.body.description ?? undefined,
        price: req.body.price ?? undefined,
        active: req.body.active ?? undefined,
      },
    })
    res.json(product)
  })
)

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.product.delete({ where: { id: req.params.id } })
    res.status(204).send()
  })
)

export default router
