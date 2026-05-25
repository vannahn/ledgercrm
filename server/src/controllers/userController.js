import User from '../models/User.js'

// Quản lý người dùng: danh sách, tạo mới, xóa, đặt lại mật khẩu
export async function list(req, res) {
  try {
    const users = await User.find({}, { password: 0 })
    res.json(users)
  } catch (err) {
    console.error('List users error:', err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

// Tạo người dùng mới với kiểm tra username trùng, mật khẩu tối thiểu 6 ký tự và quyền hạn
export async function create(req, res) {
  try {
    let { username, password, role, restrictedToClient } = req.body
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' })
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' })
    }
    const existing = await User.findOne({ username })
    if (existing) {
      return res.status(409).json({ message: 'Username already exists' })
    }
    if (Array.isArray(restrictedToClient)) {
      restrictedToClient = restrictedToClient.filter(Boolean)
    }
    const user = await User.create({
      username,
      password,
      role: role || 'manager',
      restrictedToClient: restrictedToClient?.length ? restrictedToClient : undefined,
    })
    res.status(201).json({ _id: user._id, username: user.username, role: user.role, restrictedToClient: user.restrictedToClient })
  } catch (err) {
    console.error('Create user error:', err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

// Xóa người dùng, không cho phép tự xóa bản thân
export async function remove(req, res) {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete yourself' })
    }
    const user = await User.findByIdAndDelete(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ message: 'Deleted' })
  } catch (err) {
    console.error('Delete user error:', err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

// Đặt lại mật khẩu cho người dùng, tự động hash nhờ mongoose hook
export async function resetPassword(req, res) {
  try {
    const { password } = req.body
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' })
    }
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    user.password = password
    await user.save()
    res.json({ message: 'Password reset successfully' })
  } catch (err) {
    console.error('Reset password error:', err)
    res.status(500).json({ message: 'Internal server error' })
  }
}
