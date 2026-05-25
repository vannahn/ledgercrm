import mongoose from 'mongoose'

// Schema Mongoose cho dự án: lưu thông tin công việc, khách hàng, thanh toán, trạng thái
const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    client: { type: String, required: true },
    description: { type: String, default: '' },
    amount: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'partial', 'paid'],
      default: 'unpaid',
    },
    amountPaid: { type: Number, default: 0, min: 0 },
    targetMonth: { type: Number, required: true, min: 1, max: 12 },
    targetYear: { type: Number, required: true },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'review', 'done', 'cancel'],
      default: 'todo',
    },
    publicCode: { type: String, default: '' },
  },
  { timestamps: true }
)

// Index cho các truy vấn lọc theo trạng thái thanh toán, tháng và năm
projectSchema.index({ paymentStatus: 1, targetMonth: 1, targetYear: 1 })
projectSchema.index({ status: 1 })

export default mongoose.model('Project', projectSchema)
