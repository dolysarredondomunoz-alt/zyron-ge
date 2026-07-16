import prisma from './prisma'

const INTERVAL_MS = 60_000
let timer: NodeJS.Timeout | null = null

// Motor de seguimiento automático: procesa los FollowUp activos vencidos,
// registra la actividad en el lead, envía el mensaje a la conversación abierta
// (si existe) y reprograma según la cadencia o desactiva la regla.
export async function processDueFollowUps(): Promise<number> {
  const now = new Date()

  const due = await prisma.followUp.findMany({
    where: { active: true, nextAt: { lte: now } },
  })

  for (const followUp of due) {
    const cadence = followUp.cadence as { intervalDays?: number } | null
    const intervalDays = cadence?.intervalDays

    await prisma.leadActivity.create({
      data: {
        leadId: followUp.leadId,
        type: 'FOLLOW_UP_AUTO',
        content: followUp.template,
        meta: { followUpId: followUp.id, attempt: followUp.attempts + 1 },
      },
    })

    const openConversation = await prisma.conversation.findFirst({
      where: { leadId: followUp.leadId, status: 'OPEN' },
      orderBy: { createdAt: 'desc' },
    })

    if (openConversation) {
      const message = await prisma.message.create({
        data: {
          conversationId: openConversation.id,
          sender: 'AI',
          content: followUp.template,
          meta: { automated: true, followUpId: followUp.id },
        },
      })
      await prisma.conversation.update({
        where: { id: openConversation.id },
        data: { lastMessageAt: message.createdAt },
      })
    }

    await prisma.followUp.update({
      where: { id: followUp.id },
      data: {
        attempts: { increment: 1 },
        ...(intervalDays && intervalDays > 0
          ? { nextAt: new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000) }
          : { active: false }),
      },
    })
  }

  return due.length
}

export function startFollowUpScheduler() {
  if (timer) return

  timer = setInterval(() => {
    processDueFollowUps().catch((error) => {
      // eslint-disable-next-line no-console
      console.error('Error procesando seguimientos automáticos:', error)
    })
  }, INTERVAL_MS)

  timer.unref()
}
