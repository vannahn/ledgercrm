import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

// Schema Mongoose cho người dùng: tên đăng nhập, mật khẩu, vai trò, giới hạn quyền
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['admin', 'manager'], default: 'manager' },
  restrictedToClient: { type: [String], default: undefined },
})

// Tự động mã hóa mật khẩu bằng bcrypt trước khi lưu vào database
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// So sánh mật khẩu nhập vào với hash đã lưu, trả về true/false
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

export default mongoose.model('User', userSchema)
