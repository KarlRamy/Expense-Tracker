import mongoose from 'mongoose'
import { config } from './config.js'
import { defaultCategories } from './constants.js'
import { Category } from './models.js'

export async function connectToDatabase() {
  await mongoose.connect(config.mongoUri)
}

export async function seedDefaultCategories() {
  await Promise.all(defaultCategories.map(({ name, type }) => Category.updateOne(
    { userId: null, name, type },
    { $setOnInsert: { userId: null, name, type } },
    { upsert: true },
  )))
}
