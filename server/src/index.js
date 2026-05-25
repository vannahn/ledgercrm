// File chính: Khởi tạo server Express, kết nối MongoDB, đăng ký routes
import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import publicRoutes from './routes/public.js'
import authRoutes from './routes/auth.js'
import projectRoutes from './routes/projects.js'
import statsRoutes from './routes/stats.js'
import userRoutes from './routes/users.js'
import clientRoutes from './routes/clients.js'
import importRoutes from './routes/import.js'
import yearRoutes from './routes/years.js'

// Kiểm tra biến môi trường bắt buộc trước khi chạy
if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET environment variable is required')
  process.exit(1)
}

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI environment variable is required')
  process.exit(1)
}

// Tạo ứng dụng Express
const app = express()

// Middleware bảo mật và parsing request
app.use(helmet())
app.use(cors({
  origin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',')
    : function (origin, cb) {
        if (!origin || /^https?:\/\/localhost(:\d+)?$/.test(origin)) return cb(null, true)
        cb(null, false)
      },
  credentials: true,
}))
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())

// Đăng ký các nhóm route theo tiền tố API
app.use('/api/public', publicRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/users', userRoutes)
app.use('/api/clients', clientRoutes)
app.use('/api/import', importRoutes)
app.use('/api/years', yearRoutes)

const PORT = process.env.PORT || 5000

// Kết nối MongoDB và khởi động server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB')
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err)
    process.exit(1)
  })
