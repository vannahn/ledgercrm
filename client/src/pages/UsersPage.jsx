// Trang quản lý người dùng (chỉ admin) – thêm, xóa, đặt lại mật khẩu
import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import api from '../api/client'
import useAuth from '../hooks/useAuth'
import toast from 'react-hot-toast'
import MultiSelect from '../components/MultiSelect'

export default function UsersPage() {
  const { user: currentUser } = useAuth()
  if (currentUser?.role !== 'admin') return <Navigate to="/dashboard" replace />
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [showReset, setShowReset] = useState(null)
  const [form, setForm] = useState({ username: '', password: '', role: 'manager', restrictedToClient: [] })
  const [clients, setClients] = useState([])
  const [resetPass, setResetPass] = useState('')

  // Lấy danh sách người dùng từ API
  useEffect(() => {
    api
      .get('/users')
      .then((res) => setUsers(res.data))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false))
  }, [])

  // Khi mở modal tạo user, lấy danh sách client để gán quyền
  useEffect(() => {
    if (showCreate) {
      api.get('/clients').then((res) => setClients(res.data)).catch(() => {})
    }
  }, [showCreate])

  // Tạo user mới qua API
  async function handleCreate(e) {
    e.preventDefault()
    try {
      await api.post('/users', { ...form, restrictedToClient: form.restrictedToClient.length ? form.restrictedToClient : null })
      toast.success('Đã thêm user')
      setShowCreate(false)
      setForm({ username: '', password: '', role: 'manager', restrictedToClient: [] })
      const res = await api.get('/users')
      setUsers(res.data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error')
    }
  }

  // Đặt lại mật khẩu cho user
  async function handleResetPassword(id) {
    try {
      await api.put(`/users/${id}/reset-password`, { password: resetPass })
      toast.success('Đã đặt lại mật khẩu')
      setShowReset(null)
      setResetPass('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error')
    }
  }

  // Xóa user sau khi xác nhận
  async function handleDelete(id, username) {
    if (!window.confirm(`Xóa user "${username}"?`)) return
    try {
      await api.delete(`/users/${id}`)
      toast.success('Đã xóa user')
      setUsers((prev) => prev.filter((u) => u._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error')
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
          Quản lý người dùng
        </h1>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 self-start"
        >
          + Thêm user
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Đang tải...</div>
      ) : (
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-sm min-w-[500px] whitespace-nowrap">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tài khoản</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Vai trò</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Giới hạn Client</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-gray-400">
                    Chưa có user nào
                  </td>
                </tr>
              )}
              {users.map((u) => (
                <tr key={u._id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className="font-medium text-gray-800">{u.username}</span>
                    {u._id === currentUser?.id && (
                      <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        Bạn
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-left text-sm text-gray-600">
                    {u.restrictedToClient?.length > 0 ? u.restrictedToClient.join(', ') : (
                      <span className="text-gray-400">Toàn bộ</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => { setShowReset(u._id); setResetPass('') }}
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Đặt lại mật khẩu
                      </button>
                      {u._id !== currentUser?.id && (
                        <button
                          onClick={() => handleDelete(u._id, u.username)}
                          className="text-red-600 hover:underline text-xs"
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-sm mx-4 p-6">
            <h2 className="text-lg font-semibold mb-4">Thêm user</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Tài khoản
                </label>
                <input
                  value={form.username}
                  onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  required
                  minLength={6}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Vai trò</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Giới hạn Client <span className="text-gray-400 font-normal">(để trống = toàn quyền)</span>
                </label>
                <MultiSelect
                  options={clients}
                  value={form.restrictedToClient}
                  onChange={(val) => setForm((f) => ({ ...f, restrictedToClient: val }))}
                  placeholder="Tìm hoặc thêm client..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowCreate(false); setForm({ username: '', password: '', role: 'manager', restrictedToClient: [] }) }}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  Thêm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showReset && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-sm mx-4 p-6">
            <h2 className="text-lg font-semibold mb-4">Đặt lại mật khẩu</h2>
            <form
              onSubmit={(e) => { e.preventDefault(); handleResetPassword(showReset) }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Mật khẩu mới
                </label>
                <input
                  type="password"
                  value={resetPass}
                  onChange={(e) => setResetPass(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  required
                  minLength={6}
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReset(null)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
