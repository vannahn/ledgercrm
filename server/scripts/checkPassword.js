import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from '../src/models/User.js'

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ledgercrm'
await mongoose.connect(MONGO_URI)

const user = await User.findOne({ username: 'admin' })
if (!user) {
  console.log('User not found')
  process.exit()
}

console.log('Username:', user.username)
console.log('Role:', user.role)
console.log('Password hash:', user.password)
console.log('Hash length:', user.password.length)

const match = await bcrypt.compare('admin123', user.password)
console.log('bcrypt.compare result:', match)

await mongoose.disconnect()
