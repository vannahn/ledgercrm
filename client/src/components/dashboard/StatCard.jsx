// Thẻ hiển thị số liệu thống kê trên Dashboard
export default function StatCard({ title, value, icon, color }) {
  return (
    <div className="bg-white rounded-xl border p-5 flex items-center gap-4">
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl ${color}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  )
}
