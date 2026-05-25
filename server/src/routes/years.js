import { Router } from 'express'
import { list } from '../controllers/yearController.js'

const router = Router()
// API không cần xác thực: lấy danh sách năm cho dropdown
router.get('/', list)

export default router
