import { Router } from 'express'
import auth from '../middleware/auth.js'
import multer from 'multer'
import { importExcel } from '../controllers/importController.js'

// Upload file vào memory buffer, không lưu xuống đĩa
const upload = multer({ storage: multer.memoryStorage() })
const router = Router()
router.use(auth)

// Yêu cầu xác thực: nhận file Excel và import vào database
router.post('/excel', upload.single('file'), importExcel)

export default router
