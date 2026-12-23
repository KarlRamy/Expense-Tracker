import { PrismaClient } from '@prisma/client'
import { config } from './config.js'
import { defaultCategories } from './constants.js'

export const prisma = new PrismaClient({
  datasources: { db: { url: config.databaseUrl } },
})

export async function connectToDatabase() {
  await prisma.$connect()
}

export async function seedDefaultCategories() {
  await prisma.category.createMany({
    data: defaultCategories.map(({ name, type }) => ({
      name,
      nameKey: name.toLowerCase(),
      type,
    })),
    skipDuplicates: true,
  })
}
