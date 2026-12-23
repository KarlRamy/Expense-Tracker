import mongoose from 'mongoose'
import { transactionTypes } from './constants.js'

const { Schema } = mongoose

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  tokenVersion: { type: Number, default: 0 },
}, { timestamps: { createdAt: true, updatedAt: false } })

const categorySchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  name: { type: String, required: true, trim: true, maxlength: 40 },
  type: { type: String, enum: transactionTypes, required: true },
}, { timestamps: true })

categorySchema.index(
  { userId: 1, name: 1, type: 1 },
  { unique: true, partialFilterExpression: { userId: { $type: 'objectId' } } },
)

const transactionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  type: { type: String, enum: transactionTypes, required: true },
  amount: { type: Number, required: true, min: 0.01 },
  description: { type: String, trim: true, maxlength: 160, default: '' },
  transactionDate: { type: Date, required: true },
}, { timestamps: true })

transactionSchema.index({ userId: 1, transactionDate: -1 })

export const User = mongoose.model('User', userSchema)
export const Category = mongoose.model('Category', categorySchema)
export const Transaction = mongoose.model('Transaction', transactionSchema)
