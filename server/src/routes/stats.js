import { Router } from 'express'
import auth from '../middleware/auth.js'
import admin from '../middleware/admin.js'
import { summary, monthly } from '../controllers/statsController.js'

const router = Router()
router.use(auth)
router.use(admin)

// Yêu cầu xác thực + quyền admin: tổng quan và chi tiết theo tháng
router.get('/summary', summary)
router.get('/monthly', monthly)

export default router
