import { Router } from 'express'
import auth from '../middleware/auth.js'
import { list } from '../controllers/clientController.js'

const router = Router()
router.use(auth)
// Yêu cầu xác thực: lấy danh sách khách hàng cho dropdown
router.get('/', list)

export default router
