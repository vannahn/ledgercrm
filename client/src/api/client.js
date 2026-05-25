// Cấu hình Axios để gọi API backend
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

// Interceptor xử lý lỗi 401 – tự động chuyển hướng về trang đăng nhập
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
