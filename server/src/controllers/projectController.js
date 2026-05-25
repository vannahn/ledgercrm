import Project from '../models/Project.js'

// CRUD dự án: cho phép lọc, tìm kiếm, phân trang và sắp xếp
export async function list(req, res) {
  const { status, paymentStatus, search, targetMonth, targetYear, page, limit, sortField, sortOrder } = req.query
  const filter = {}
  // Nếu user bị giới hạn client, chỉ xem được dự án của client đó
  if (req.user.restrictedToClient?.length) {
    filter.client = { $in: req.user.restrictedToClient }
  }
  if (status) filter.status = status
  if (paymentStatus) filter.paymentStatus = paymentStatus
  if (targetMonth) filter.targetMonth = parseInt(targetMonth)
  if (targetYear) filter.targetYear = parseInt(targetYear)
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { client: { $regex: search, $options: 'i' } },
    ]
  }

  // Tính toán phân trang: page tối thiểu là 1, limit từ 1 đến 100
  const pageNum = Math.max(1, parseInt(page) || 1)
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20))
  const skip = (pageNum - 1) * limitNum

  // Xây dựng điều kiện sắp xếp, mặc định theo createdAt giảm dần
  const sort = {}
  if (sortField) {
    sort[sortField] = sortOrder === 'asc' ? 1 : -1
  } else {
    sort.createdAt = -1
  }

  const [projects, total] = await Promise.all([
    Project.find(filter).sort(sort).skip(skip).limit(limitNum),
    Project.countDocuments(filter),
  ])

  res.json({
    data: projects,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  })
}

// Tạo dự án mới, chỉ cho phép nếu user không bị giới hạn client
export async function create(req, res) {
  if (req.user.restrictedToClient) {
    return res.status(403).json({ message: 'No permission to create projects' })
  }
  const project = await Project.create(req.body)
  res.status(201).json(project)
}

// Kiểm tra xem user có quyền truy cập dự án của client này không
function isAllowed(project, user) {
  if (!user.restrictedToClient?.length) return true
  return user.restrictedToClient.includes(project.client)
}

// Cập nhật dự án, user bị giới hạn chỉ được sửa paymentStatus và amountPaid
export async function update(req, res) {
  const project = await Project.findById(req.params.id)
  if (!project) return res.status(404).json({ message: 'Project not found' })

  if (!isAllowed(project, req.user)) {
    return res.status(403).json({ message: 'No permission for this client' })
  }

  // User bị giới hạn chỉ được phép cập nhật trạng thái thanh toán
  if (req.user.restrictedToClient?.length) {
    const allowed = ['paymentStatus', 'amountPaid']
    const keys = Object.keys(req.body)
    if (!keys.every((k) => allowed.includes(k))) {
      return res.status(403).json({ message: 'Only payment status can be updated' })
    }
  }

  Object.assign(project, req.body)
  await project.save()
  res.json(project)
}

// Xóa dự án, user bị giới hạn không được phép xóa
export async function remove(req, res) {
  const project = await Project.findById(req.params.id)
  if (!project) return res.status(404).json({ message: 'Project not found' })

  if (!isAllowed(project, req.user)) {
    return res.status(403).json({ message: 'No permission for this client' })
  }

  if (req.user.restrictedToClient?.length) {
    return res.status(403).json({ message: 'No permission to delete projects' })
  }

  await Project.findByIdAndDelete(req.params.id)
  res.json({ message: 'Deleted' })
}

// Cập nhật trạng thái dự án (todo/in_progress/review/done/cancel)
export async function updateStatus(req, res) {
  const { status } = req.body
  const validStatuses = ['todo', 'in_progress', 'review', 'done', 'cancel']
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status' })
  }

  const project = await Project.findById(req.params.id)
  if (!project) return res.status(404).json({ message: 'Project not found' })

  if (!isAllowed(project, req.user)) {
    return res.status(403).json({ message: 'No permission for this client' })
  }

  project.status = status
  await project.save()
  res.json(project)
}
