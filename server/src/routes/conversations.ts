import { Router } from 'express'
import { Prisma } from '@prisma/client'
import prisma from '../lib/prisma'
import { generateReply, recommendProducts } from '../lib/ai'
import { createConversationWithMessage } from '../lib/conversations'
import { asyncHandler } from '../middleware/error'
import validate from '../middleware/validate'
import { conversationCreateSchema, messageSchema } from '../validation/schemas'

const router = Router()

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const conversations = await prisma.conversation.findMany({
      orderBy: [{ lastMessageAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
      include: {
        lead: { select: { id: true, name: true, status: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
        _count: { select: { messages: true } },
      },
    })

    res.json(
      conversations.map((conversation) => ({
        id: conversation.id,
        channel: conversation.channel,
        status: conversation.status,
        lead: conversation.lead,
        lastMessage: conversation.messages[0] ?? null,
        messageCount: conversation._count.messages,
        lastMessageAt: conversation.lastMessageAt,
        createdAt: conversation.createdAt,
      }))
    )
  })
)

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const conversation = await prisma.conversation.findUnique({
      where: { id: req.params.id },
      include: {
        lead: { select: { id: true, name: true, status: true, notes: true } },
        messages: { orderBy: { createdAt: 'asc' } },
      },
    })

    if (!conversation) {
      return res.status(404).json({ error: 'Conversación no encontrada' })
    }

    res.json(conversation)
  })
)

router.post(
  '/',
  validate(conversationCreateSchema),
  asyncHandler(async (req, res) => {
    const conversation = await createConversationWithMessage(req.body)
    res.status(201).json(conversation)
  })
)

router.post(
  '/:id/messages',
  validate(messageSchema),
  asyncHandler(async (req, res) => {
    const conversation = await prisma.conversation.findUnique({ where: { id: req.params.id } })

    if (!conversation) {
      return res.status(404).json({ error: 'Conversación no encontrada' })
    }

    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        sender: req.body.sender ?? 'AGENT',
        content: req.body.content,
      },
    })

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: message.createdAt },
    })

    res.status(201).json(message)
  })
)

// Genera una respuesta de Zyron AI con recomendación de productos y la guarda en el hilo
router.post(
  '/:id/ai-reply',
  asyncHandler(async (req, res) => {
    const conversation = await prisma.conversation.findUnique({
      where: { id: req.params.id },
      include: {
        lead: true,
        messages: { orderBy: { createdAt: 'asc' } },
      },
    })

    if (!conversation) {
      return res.status(404).json({ error: 'Conversación no encontrada' })
    }

    const products = await prisma.product.findMany({ where: { active: true } })

    const recentContents = conversation.messages
      .filter((message) => message.sender !== 'AI')
      .slice(-6)
      .map((message) => message.content)

    const recommendations = recommendProducts(conversation.lead, recentContents, products)

    const lastUserMessage =
      [...conversation.messages].reverse().find((message) => message.sender === 'USER')?.content ?? null

    const content = generateReply(conversation.lead, lastUserMessage, recommendations)

    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        sender: 'AI',
        content,
        meta: { recommendations } as unknown as Prisma.InputJsonValue,
      },
    })

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: message.createdAt },
    })

    res.status(201).json({ message, recommendations })
  })
)

export default router
