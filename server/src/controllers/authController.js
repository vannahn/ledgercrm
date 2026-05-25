import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Xử lý đăng nhập, đăng ký và đăng xuất
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 60 * 60 * 1000,
  path: '/',
}

// Tạo JWT chứa id, role và quyền giới hạn client, hết hạn sau 1 giờ
function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, restrictedToClient: user.restrictedToClient },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  )
}

// Ghi token vào cookie httpOnly để trình duyệt tự động gửi kèm request
function setTokenCookie(res, token) {
  res.cookie('token', token, COOKIE_OPTIONS)
}

// Xác thực thông tin đăng nhập và trả về JWT + thông tin user
export async function login(req, res) {
  try {
    const { username, password } = req.body
    const user = await User.findOne({ username })
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }
    const token = signToken(user)
    setTokenCookie(res, token)
    res.json({ token, user: { username: user.username, role: user.role, restrictedToClient: user.restrictedToClient } })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

// Tạo tài khoản mới, tự động đăng nhập và trả về token
export async function register(req, res) {
  try {
    const { username, password } = req.body
    const existing = await User.findOne({ username })
    if (existing) {
      return res.status(409).json({ message: 'Registration failed' })
    }
    const user = await User.create({ username, password })
    const token = signToken(user)
    setTokenCookie(res, token)
    res.status(201).json({ token, user: { username: user.username, role: user.role, restrictedToClient: user.restrictedToClient } })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

// Xóa cookie token để đăng xuất người dùng
export async function logout(req, res) {
  res.clearCookie('token', { path: '/' })
  res.json({ message: 'Logged out' })
}
