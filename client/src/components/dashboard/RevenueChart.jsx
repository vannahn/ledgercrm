// Biểu đồ cột doanh thu và công nợ theo tháng (dùng Recharts)
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

// Rút gọn số tiền về đơn vị triệu (M) hoặc nghìn (K)
function formatCurrency(val) {
  if (val >= 1_000_000) return (val / 1_000_000).toFixed(0) + 'M'
  if (val >= 1_000) return (val / 1_000).toFixed(0) + 'K'
  return val
}

export default function RevenueChart({ data }) {
  // Chuyển đổi dữ liệu API thành định dạng biểu đồ
  const chartData = (data || []).map((d) => ({
    name: `T${d.month}`,
    Revenue: d.revenue,
    Debt: d.debt,
  }))

  return (
    <div className="bg-white rounded-xl border p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">
        Doanh thu &amp; Công nợ theo tháng
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <XAxis dataKey="name" fontSize={12} />
          <YAxis tickFormatter={formatCurrency} fontSize={12} />
          <Tooltip
            formatter={(val) =>
              new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
              }).format(val)
            }
          />
          <Legend />
          <Bar dataKey="Revenue" fill="#3b82f6" radius={4} />
          <Bar dataKey="Debt" fill="#f59e0b" radius={4} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
