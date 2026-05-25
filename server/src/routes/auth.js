import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { login, register, logout } from '../controllers/authController.js'
import { validateRegister, validateLogin } from '../middleware/validate.js'
import auth from '../middleware/auth.js'

// Giới hạn số lần gọi API auth: tối đa 20 lần trong 15 phút
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Too many requests, please try again later' },
})

const router = Router()
router.use(limiter)
// Đăng nhập, đăng ký (không cần auth) và đăng xuất (cần auth)
router.post('/login', validateLogin, login)
router.post('/register', validateRegister, register)
router.post('/logout', auth, logout)

export default router
