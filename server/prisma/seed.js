const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcrypt')

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  const saltRounds = 10

  const adminPasswordHash = await bcrypt.hash('adminpass', saltRounds)
  const leaderPasswordHash = await bcrypt.hash('leaderpass', saltRounds)
  const advisorPasswordHash = await bcrypt.hash('advisorpass', saltRounds)

  // Create users
  const admin = await prisma.user.create({
    data: {
      email: 'admin@zyron.test',
      name: 'Admin ZYRON',
      password: adminPasswordHash,
      role: 'ADMIN'
    }
  })

  const leader = await prisma.user.create({
    data: {
      email: 'leader@zyron.test',
      name: 'Leader Test',
      password: leaderPasswordHash,
      role: 'LEADER',
      sponsorId: admin.id
    }
  })

  const advisor = await prisma.user.create({
    data: {
      email: 'advisor@zyron.test',
      name: 'Advisor Test',
      password: advisorPasswordHash,
      role: 'ADVISOR',
      sponsorId: leader.id
    }
  })

  // Products
  const products = [
    { sku: 'GANO-001', name: 'Ganoderma Plus', description: 'Suplemento Ganoderma', price: 29.9 },
    { sku: 'GANO-002', name: 'Gano Energy', description: 'Energizante natural', price: 19.5 },
    { sku: 'GANO-003', name: 'Gano Skin', description: 'Cuidado de la piel', price: 24.0 }
  ]

  for (const p of products) {
    await prisma.product.create({ data: p })
  }

  console.log('Seeding finished.')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
