import { Router } from 'express'
import { getPublicProjects, updatePublicPayment } from '../controllers/publicController.js'

const router = Router()
// API công khai không cần xác thực: xem dự án và cập nhật thanh toán
router.get('/projects', getPublicProjects)
router.patch('/projects/:id/payment', updatePublicPayment)

export default router
