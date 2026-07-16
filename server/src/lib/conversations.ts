import prisma from './prisma'

// Creación de conversación con primer mensaje, compartida por /conversations y /crm
export async function createConversationWithMessage(input: {
  leadId: string
  channel?: string | null
  content?: string | null
}) {
  const conversation = await prisma.conversation.create({
    data: {
      leadId: input.leadId,
      channel: input.channel ?? 'web',
      status: 'OPEN',
    },
    include: { lead: { select: { id: true, name: true } } },
  })

  const message = await prisma.message.create({
    data: {
      conversationId: conversation.id,
      sender: 'USER',
      content: input.content ?? 'Mensaje nuevo',
    },
  })

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { lastMessageAt: message.createdAt },
  })

  return conversation
}
