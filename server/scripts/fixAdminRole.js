import mongoose from 'mongoose'
import User from '../src/models/User.js'

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ledgercrm'
await mongoose.connect(MONGO_URI)

await User.updateOne({ username: 'admin' }, { $set: { role: 'admin' } })
console.log('Admin role set')

const user = await User.findOne({ username: 'admin' })
console.log('User:', user.username, '- Role:', user.role)

await mongoose.disconnect()
