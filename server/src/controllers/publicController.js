import Project from '../models/Project.js'

// API công khai (không cần đăng nhập): xem và cập nhật thanh toán dự án
export async function getPublicProjects(req, res) {
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  const code = req.query.code

  // Chỉ hiển thị dự án chưa thanh toán hết trong tháng hiện tại
  const filter = {
    paymentStatus: { $ne: 'paid' },
    targetMonth: currentMonth,
    targetYear: currentYear,
  }
  if (code) filter.publicCode = code

  const projects = await Project.find(
    filter,
    { name: 1, client: 1, amount: 1, amountPaid: 1, paymentStatus: 1, description: 1 }
  ).sort({ createdAt: -1 })

  // Tính tổng số tiền còn nợ
  const total = projects.reduce((s, p) => s + (p.amount - p.amountPaid), 0)
  res.json({ month: currentMonth, year: currentYear, count: projects.length, total, projects })
}

// Cho phép khách hàng cập nhật trạng thái thanh toán qua link công khai
export async function updatePublicPayment(req, res) {
  try {
    const { paymentStatus, amountPaid } = req.body
    if (!['unpaid', 'partial', 'paid'].includes(paymentStatus)) {
      return res.status(400).json({ message: 'Invalid payment status' })
    }
    const update = { paymentStatus }
    if (amountPaid !== undefined) {
      update.amountPaid = Number(amountPaid)
    }
    const project = await Project.findByIdAndUpdate(req.params.id, update, {
      new: true,
      select: 'name client amount amountPaid paymentStatus description',
    })
    if (!project) return res.status(404).json({ message: 'Project not found' })
    res.json(project)
  } catch (err) {
    console.error('Public update error:', err)
    res.status(500).json({ message: 'Internal server error' })
  }
}
