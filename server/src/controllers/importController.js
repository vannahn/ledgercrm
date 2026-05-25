import XLSX from 'xlsx'
import Project from '../models/Project.js'

// Import dự án từ file Excel: đọc, parse và tạo hàng loạt vào database
export async function importExcel(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    // Đọc và parse sheet đầu tiên từ file Excel
    const wb = XLSX.read(req.file.buffer, { type: 'buffer' })
    const ws = wb.Sheets[wb.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })

    if (rows.length === 0) {
      return res.status(400).json({ message: 'File is empty' })
    }

    // Mặc định targetMonth và targetYear là tháng hiện tại nếu file không có ngày
    const now = new Date()
    const currentMonth = now.getMonth() + 1
    const currentYear = now.getFullYear()

    let created = 0
    let skipped = 0
    const errors = []

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const client = String(row[0] || '').trim()
      const name = String(row[1] || row[0] || '').trim()
      const amount = parseFloat(String(row[2] || row[1] || '0').replace(/[^\d.]/g, '')) || 0
      const paymentText = String(row[3] || row[2] || '').trim()
      const dateRaw = row[4] || row[3]
      const note = String(row[5] || '').trim()

      if (!name || amount === 0) {
        skipped++
        continue
      }

      const paymentStatus = paymentText.includes('Đã thanh toán') ? 'paid' : paymentText.includes('một phần') ? 'partial' : 'unpaid'
      const status = paymentStatus === 'paid' ? 'done' : 'in_progress'

      let targetMonth = currentMonth
      let targetYear = currentYear

      // Nếu cột ngày là số Excel, chuyển đổi sang ngày thực
      if (typeof dateRaw === 'number' && dateRaw > 40000) {
        const excelEpoch = new Date(1899, 11, 30)
        const date = new Date(excelEpoch.getTime() + dateRaw * 86400000)
        targetMonth = date.getMonth() + 1
        targetYear = date.getFullYear()
      }

      try {
        await Project.create({
          name,
          client: client || name,
          description: note || `Imported from Excel`,
          amount,
          paymentStatus,
          amountPaid: paymentStatus === 'paid' ? amount : 0,
          targetMonth,
          targetYear,
          status,
        })
        created++
      } catch (err) {
        errors.push({ row: i + 1, message: err.message })
      }
    }

    res.json({
      total: rows.length,
      created,
      skipped,
      errors: errors.length,
      errorDetails: errors.slice(0, 10),
    })
  } catch (err) {
    console.error('Import error:', err)
    res.status(500).json({ message: 'Import failed' })
  }
}
