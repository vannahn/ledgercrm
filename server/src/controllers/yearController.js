import Project from '../models/Project.js'

// Lấy danh sách các năm có dự án (dùng cho dropdown lọc năm)
export async function list(req, res) {
  const years = await Project.distinct('targetYear')
  years.sort((a, b) => a - b)
  res.json({ years })
}
