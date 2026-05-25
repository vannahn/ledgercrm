// Context quản lý trạng thái xác thực (đăng nhập, đăng ký, đăng xuất)
import { createContext, useState, useEffect } from 'react'
import api from '../api/client'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Khởi tạo user từ localStorage nếu đã đăng nhập trước đó
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  // Đồng bộ user vào localStorage mỗi khi state thay đổi
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
  }, [user])

  // Gọi API đăng nhập, lưu token và user
  async function login(username, password) {
    const res = await api.post('/auth/login', { username, password })
    api.defaults.headers.common.Authorization = `Bearer ${res.data.token}`
    setUser(res.data.user)
    return res.data
  }

  // Gọi API đăng ký tài khoản mới
  async function register(username, password) {
    const res = await api.post('/auth/register', { username, password })
    api.defaults.headers.common.Authorization = `Bearer ${res.data.token}`
    setUser(res.data.user)
    return res.data
  }

  // Xóa token và user, gọi API logout
  async function logout() {
    delete api.defaults.headers.common.Authorization
    try {
      await api.post('/auth/logout')
    } catch {
      // ignore
    }
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
