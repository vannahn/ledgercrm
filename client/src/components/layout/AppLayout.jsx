// Layout chính cho các trang yêu cầu đăng nhập: sidebar, header, nội dung
import { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

// Danh sách menu điều hướng, adminOnly = true chỉ hiển thị với admin
const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊', adminOnly: true },
  { to: '/projects', label: 'Dự án', icon: '📋' },
  { to: '/kanban', label: 'Kanban', icon: '📌' },
  { to: '/users', label: 'Người dùng', icon: '👤', adminOnly: true },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  // Lọc menu: ẩn mục admin nếu user không phải admin
  const visibleItems = navItems.filter((item) => !item.adminOnly || user?.role === 'admin')

  return (
    <div className="min-h-screen flex bg-gray-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-56 bg-white border-r flex flex-col transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 flex items-center px-4 border-b">
          <NavLink to="/dashboard" className="font-bold text-lg text-gray-800" onClick={() => setSidebarOpen(false)}>
            LedgerCRM
          </NavLink>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t p-3">
          <div className="text-xs text-gray-400 mb-1">{user?.username}</div>
          {user?.restrictedToClient?.length > 0 && (
            <div className="text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full mb-2 truncate">
              {user.restrictedToClient.join(', ')}
            </div>
          )}
          <button
            onClick={logout}
            className="w-full text-left text-sm text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg"
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto min-w-0">
        <div className="sticky top-0 z-10 bg-white border-b lg:hidden flex items-center h-12 px-4 gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-600 hover:text-gray-800"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="font-semibold text-gray-800">LedgerCRM</span>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
