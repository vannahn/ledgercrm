// Component gốc của ứng dụng, định nghĩa tất cả các route
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import PublicPage from './pages/PublicPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ProjectsPage from './pages/ProjectsPage'
import KanbanPage from './pages/KanbanPage'
import UsersPage from './pages/UsersPage'
import ProtectedRoute from './components/layout/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'

export default function App() {
  // AuthProvider bọc toàn bộ ứng dụng để cung cấp context xác thực
  return (
    <AuthProvider>
      <Routes>
      <Route path="/" element={<PublicPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/kanban" element={<KanbanPage />} />
        <Route path="/users" element={<UsersPage />} />
      </Route>
      </Routes>
    </AuthProvider>
  )
}
