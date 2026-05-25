import { Router } from 'express'
import auth from '../middleware/auth.js'
import admin from '../middleware/admin.js'
import audit from '../middleware/audit.js'
import { list, create, remove, resetPassword } from '../controllers/userController.js'

const router = Router()
router.use(auth)
router.use(admin)

// Yêu cầu xác thực + quyền admin: các thao tác tạo/xóa/reset đều được ghi audit log
router.get('/', list)
router.post('/', audit('create-user'), create)
router.delete('/:id', audit('delete-user'), remove)
router.put('/:id/reset-password', audit('reset-password'), resetPassword)

export default router
