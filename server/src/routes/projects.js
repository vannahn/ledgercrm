import { Router } from 'express'
import auth from '../middleware/auth.js'
import { list, create, update, remove, updateStatus } from '../controllers/projectController.js'
import { validateProject } from '../middleware/validate.js'

const router = Router()
router.use(auth)

// Tất cả route đều yêu cầu xác thực: danh sách, tạo, cập nhật, xóa, cập nhật trạng thái
router.get('/', list)
router.post('/', validateProject, create)
router.put('/:id', update)
router.delete('/:id', remove)
router.patch('/:id/status', updateStatus)

export default router
