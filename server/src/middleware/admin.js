// Kiểm tra quyền admin, từ chối nếu role không phải 'admin'
export default function admin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin only' })
  }
  next()
}
