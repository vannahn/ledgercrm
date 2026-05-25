import mongoose from 'mongoose'
import Project from '../models/Project.js'
import User from '../models/User.js'

// Script seed: tạo dữ liệu mẫu và tài khoản admin ban đầu
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ledgercrm'

const sampleProjects = [
  { name: 'Website Landing Page', client: 'Công ty ABC', amount: 15000000, paymentStatus: 'unpaid', amountPaid: 0, targetMonth: 5, targetYear: 2026, status: 'in_progress', description: 'Thiết kế landing page giới thiệu sản phẩm mới' },
  { name: 'Mobile App Dev', client: 'Startup XYZ', amount: 45000000, paymentStatus: 'partial', amountPaid: 20000000, targetMonth: 5, targetYear: 2026, status: 'review', description: 'Phát triển app đặt hàng online' },
  { name: 'Hệ thống ERP', client: 'Tập đoàn VN', amount: 120000000, paymentStatus: 'unpaid', amountPaid: 0, targetMonth: 5, targetYear: 2026, status: 'todo', description: 'Triển khai ERP nội bộ' },
  { name: 'SEO Tổng thể', client: 'Thương mại DH', amount: 8000000, paymentStatus: 'paid', amountPaid: 8000000, targetMonth: 5, targetYear: 2026, status: 'done', description: 'Tối ưu SEO cho website TMĐT' },
  { name: 'Thiết kế Branding', client: 'Nhà hàng SAO', amount: 12000000, paymentStatus: 'unpaid', amountPaid: 0, targetMonth: 5, targetYear: 2026, status: 'todo', description: 'Bộ nhận diện thương hiệu' },
  { name: 'Zalo Mini App', client: 'Fintech Pay', amount: 35000000, paymentStatus: 'partial', amountPaid: 15000000, targetMonth: 5, targetYear: 2026, status: 'in_progress', description: 'App minigame trên Zalo' },
  { name: 'Bảo trì hosting', client: 'Công ty ABC', amount: 3000000, paymentStatus: 'paid', amountPaid: 3000000, targetMonth: 4, targetYear: 2026, status: 'done', description: 'Gia hạn hosting & bảo trì tháng 4' },
  { name: 'E-Commerce Web', client: 'Shop Online 365', amount: 65000000, paymentStatus: 'unpaid', amountPaid: 0, targetMonth: 6, targetYear: 2026, status: 'todo', description: 'Xây dựng web bán hàng đa kênh' },
]

// Xóa dữ liệu cũ, tạo dự án mẫu và tài khoản admin nếu chưa tồn tại
async function seed() {
  await mongoose.connect(MONGO_URI)
  console.log('Connected to MongoDB')

  await Project.deleteMany({})
  await Project.insertMany(sampleProjects)
  console.log(`Seeded ${sampleProjects.length} projects`)

  const existing = await User.findOne({ username: 'admin' })
  if (!existing) {
    await User.create({ username: 'admin', password: 'admin123', role: 'admin' })
    console.log('Created admin user (admin / admin123)')
  }

  await mongoose.disconnect()
  console.log('Done')
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
