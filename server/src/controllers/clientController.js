import Project from '../models/Project.js'

// Lấy danh sách khách hàng duy nhất từ tất cả dự án (phục vụ cho dropdown filter)
export async function list(req, res) {
  try {
    const clients = await Project.distinct('client')
    res.json(clients.sort())
  } catch (err) {
    console.error('List clients error:', err)
    res.status(500).json({ message: 'Internal server error' })
  }
}
