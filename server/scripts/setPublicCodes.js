import mongoose from 'mongoose'
import Project from '../src/models/Project.js'

async function slug(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ledgercrm'
await mongoose.connect(MONGO_URI)

const projects = await Project.find({})
let updated = 0
for (const p of projects) {
  const code = await slug(p.client)
  if (p.publicCode !== code) {
    await Project.updateOne({ _id: p._id }, { $set: { publicCode: code } })
    updated++
  }
}
console.log('Updated', updated, 'projects')
await mongoose.disconnect()
