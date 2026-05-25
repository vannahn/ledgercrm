import Project from '../models/Project.js'

// Thống kê tổng hợp: doanh thu, công nợ, số dự án mới, trạng thái theo tháng/năm
export async function summary(req, res) {
  const now = new Date()
  const rawMonth = req.query.month
  const rawYear = req.query.year
  // Xác định tháng và năm cần thống kê, 'all' nghĩa là không lọc
  const month = rawMonth && rawMonth !== 'all' ? parseInt(rawMonth) : null
  const year = rawYear && rawYear !== 'all' ? parseInt(rawYear) : null
  const displayMonth = month || 'all'
  const displayYear = year || 'all'

  const allProjects = await Project.find({})

  const currentProjects = allProjects.filter((p) => {
    if (month !== null && p.targetMonth !== month) return false
    if (year !== null && p.targetYear !== year) return false
    return true
  })

  // Tính tổng doanh thu: đã thanh toán = full amount, thanh toán một phần = amountPaid
  const totalRevenue = currentProjects.reduce((sum, p) => {
    if (p.paymentStatus === 'paid') return sum + p.amount
    if (p.paymentStatus === 'partial') return sum + p.amountPaid
    return sum
  }, 0)

  // Tính tổng công nợ: các dự án chưa thanh toán hết
  const outstandingDebt = currentProjects
    .filter((p) => p.paymentStatus !== 'paid')
    .reduce((sum, p) => sum + (p.amount - p.amountPaid), 0)

  const newProjects = allProjects.filter((p) => {
    const c = p.createdAt
    if (month !== null && c.getMonth() + 1 !== month) return false
    if (year !== null && c.getFullYear() !== year) return false
    return true
  }).length

  const projectCountByStatus = {
    todo: currentProjects.filter((p) => p.status === 'todo').length,
    in_progress: currentProjects.filter((p) => p.status === 'in_progress').length,
    review: currentProjects.filter((p) => p.status === 'review').length,
    done: currentProjects.filter((p) => p.status === 'done').length,
    cancel: currentProjects.filter((p) => p.status === 'cancel').length,
  }

  res.json({
    month: displayMonth,
    year: displayYear,
    totalRevenue,
    outstandingDebt,
    newProjects,
    projectCountByStatus,
  })
}

// Thống kê chi tiết doanh thu, công nợ và số lượng dự án theo từng tháng trong năm
export async function monthly(req, res) {
  const rawYear = req.query.year
  const year = rawYear && rawYear !== 'all' ? parseInt(rawYear) : null
  const filter = {}
  if (year !== null) filter.targetYear = year
  if (req.query.month && req.query.month !== 'all') filter.targetMonth = parseInt(req.query.month)
  const projects = await Project.find(filter)

  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const m = i + 1
    const monthProjects = projects.filter((p) => p.targetMonth === m)
    return {
      month: m,
      revenue: monthProjects.reduce((s, p) => s + p.amount, 0),
      debt: monthProjects
        .filter((p) => p.paymentStatus !== 'paid')
        .reduce((s, p) => s + (p.amount - p.amountPaid), 0),
      count: monthProjects.length,
    }
  })

  res.json({ year: year || 'all', data: monthlyData })
}
