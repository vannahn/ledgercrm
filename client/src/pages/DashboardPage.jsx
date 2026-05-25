// Trang dashboard hiển thị thống kê tổng quan (chỉ dành cho admin)
import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import api from '../api/client'
import useAuth from '../hooks/useAuth'
import StatCard from '../components/dashboard/StatCard'
import RevenueChart from '../components/dashboard/RevenueChart'

// Định dạng số tiền theo kiểu Việt Nam (VND)
function formatCurrency(val) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(val)
}

export default function DashboardPage() {
  const { user } = useAuth()
  if (user?.role !== 'admin') return <Navigate to="/projects" replace />
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [summary, setSummary] = useState(null)
  const [monthly, setMonthly] = useState(null)
  const [loading, setLoading] = useState(true)
  const [years, setYears] = useState([])

  // Lấy danh sách năm có dữ liệu để hiển thị trong dropdown
  useEffect(() => {
    api.get('/years').then((res) => {
      const y = res.data.years
      y.push(Math.max(...y, now.getFullYear()) + 1)
      setYears(y)
    }).catch(() => {})
  }, [])

  // Khi tháng/năm thay đổi, gọi API lấy summary và monthly stats
  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get(`/stats/summary?month=${month}&year=${year}`),
      api.get(`/stats/monthly?month=${month}&year=${year}`),
    ])
      .then(([sRes, mRes]) => {
        setSummary(sRes.data)
        setMonthly(mRes.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [month, year])

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Đang tải...</div>
  }

  // Hiển thị nhãn cho tháng/năm (hoặc "Tất cả")
  function label(value, type) {
    if (value === 'all') return `Tất cả ${type === 'm' ? 'tháng' : 'năm'}`
    return `${type === 'm' ? 'Tháng ' : ''}${value}`
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Dashboard</h1>
        <div className="flex gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">Tất cả tháng</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Tháng {i + 1}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">Tất cả năm</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard
          title={`Doanh thu ${label(summary?.month, 'm')}/${label(summary?.year, 'y')}`}
          value={summary ? formatCurrency(summary.totalRevenue) : '0'}
          icon="💰"
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          title={`Công nợ tồn đọng ${label(summary?.month, 'm')}/${label(summary?.year, 'y')}`}
          value={summary ? formatCurrency(summary.outstandingDebt) : '0'}
          icon="📉"
          color="bg-yellow-100 text-yellow-600"
        />
        <StatCard
          title={`Dự án mới ${label(summary?.month, 'm')}/${label(summary?.year, 'y')}`}
          value={summary ? summary.newProjects : '0'}
          icon="🚀"
          color="bg-green-100 text-green-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart data={monthly?.data} />

        <div className="bg-white rounded-xl border p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">
            Tiến độ dự án {label(summary?.month, 'm')}/{label(summary?.year, 'y')}
          </h3>
          {summary && (
            <div className="space-y-4">
              {[
                { key: 'todo', label: 'To Do', color: 'bg-gray-400' },
                { key: 'in_progress', label: 'In Progress', color: 'bg-blue-500' },
                { key: 'review', label: 'Review', color: 'bg-yellow-500' },
                { key: 'done', label: 'Done', color: 'bg-green-500' },
                { key: 'cancel', label: 'Cancel', color: 'bg-red-500' },
              ].map((s) => {
                const count = summary.projectCountByStatus[s.key] || 0
                return (
                  <div key={s.key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{s.label}</span>
                      <span className="font-semibold">{count}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className={`${s.color} h-2 rounded-full transition-all`}
                        style={{
                          width: `${
                            summary.projectCountByStatus.todo +
                            summary.projectCountByStatus.in_progress +
                            summary.projectCountByStatus.review +
                            summary.projectCountByStatus.done
                              ? (count /
                                  (summary.projectCountByStatus.todo +
                                    summary.projectCountByStatus.in_progress +
                                    summary.projectCountByStatus.review +
                                    summary.projectCountByStatus.done)) *
                                100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
