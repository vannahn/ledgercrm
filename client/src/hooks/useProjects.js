// Hook quản lý dữ liệu dự án: lấy danh sách, phân trang, lọc, CRUD
import { useState, useEffect, useCallback } from 'react'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function useProjects() {
  const [projects, setProjects] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const now = new Date()
  const [filters, setFilters] = useState({ targetMonth: now.getMonth() + 1, targetYear: now.getFullYear() })

  // Gọi API lấy danh sách dự án với bộ lọc hiện tại
  const fetch = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.status) params.set('status', filters.status)
      if (filters.paymentStatus) params.set('paymentStatus', filters.paymentStatus)
      if (filters.search) params.set('search', filters.search)
      if (filters.targetMonth) params.set('targetMonth', filters.targetMonth)
      if (filters.targetYear) params.set('targetYear', filters.targetYear)
      if (filters.page) params.set('page', filters.page)
      const qs = params.toString()
      const res = await api.get(`/projects${qs ? `?${qs}` : ''}`)
      setProjects(res.data.data)
      setPagination(res.data.pagination)
    } catch {
      toast.error('Failed to load projects')
    } finally {
      setLoading(false)
    }
  }, [filters])

  // Tự động fetch lại khi filters thay đổi
  useEffect(() => {
    fetch()
  }, [fetch])

  // Cập nhật trang hiện tại
  function setPage(page) {
    setFilters((f) => ({ ...f, page: page > 1 ? page : undefined }))
  }

  // Tạo dự án mới
  async function create(data) {
    const res = await api.post('/projects', data)
    toast.success('Đã thêm dự án')
    setFilters((f) => ({ ...f, page: undefined }))
    await fetch()
    return res.data
  }

  // Cập nhật thông tin dự án
  async function update(id, data) {
    const res = await api.put(`/projects/${id}`, data)
    toast.success('Đã cập nhật')
    await fetch()
    return res.data
  }

  // Xóa dự án
  async function remove(id) {
    await api.delete(`/projects/${id}`)
    toast.success('Đã xóa')
    await fetch()
  }

  // Cập nhật trạng thái tiến độ (dùng cho Kanban)
  async function updateStatus(id, status) {
    await api.patch(`/projects/${id}/status`, { status })
    await fetch()
  }

  return { projects, pagination, loading, filters, setFilters, setPage, create, update, remove, updateStatus }
}
