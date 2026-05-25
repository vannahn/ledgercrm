import { body, validationResult } from 'express-validator'

// Validation middleware: kiểm tra lỗi từ express-validator và trả về message đầu tiên
export function handleErrors(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg })
  }
  next()
}

// Validation cho đăng ký: username >= 3 ký tự, password >= 6 ký tự
export const validateRegister = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleErrors,
]

// Validation cho đăng nhập: username và password không được để trống
export const validateLogin = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleErrors,
]

// Validation cho tạo/cập nhật dự án: name, client, amount, targetMonth, targetYear bắt buộc
export const validateProject = [
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('client').trim().notEmpty().withMessage('Client is required'),
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('targetMonth')
    .notEmpty().withMessage('Target month is required')
    .isInt({ min: 1, max: 12 }).withMessage('Month must be 1-12'),
  body('targetYear')
    .notEmpty().withMessage('Target year is required')
    .isInt({ min: 2000, max: 2100 }).withMessage('Invalid year'),
  body('paymentStatus')
    .optional()
    .isIn(['unpaid', 'partial', 'paid']).withMessage('Invalid payment status'),
  body('status')
    .optional()
    .isIn(['todo', 'in_progress', 'review', 'done', 'cancel']).withMessage('Invalid status'),
  handleErrors,
]
