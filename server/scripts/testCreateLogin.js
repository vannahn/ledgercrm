import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from '../src/models/User.js'

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ledgercrm'
await mongoose.connect(MONGO_URI)

// Delete existing admin and recreate
await User.deleteOne({ username: 'admin' })

const user = await User.create({ username: 'admin', password: 'admin123' })
console.log('Created user:', user.username)

const found = await User.findOne({ username: 'admin' })
console.log('Found user:', found.username)

const match = await bcrypt.compare('admin123', found.password)
console.log('Password match:', match)

await mongoose.disconnect()
