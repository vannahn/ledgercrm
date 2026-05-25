// Component chọn nhiều giá trị, hỗ trợ tìm kiếm và thêm custom value
import { useState, useRef, useEffect } from 'react'

export default function MultiSelect({ options = [], value = [], onChange, placeholder = 'Chọn...' }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [custom, setCustom] = useState('')
  const containerRef = useRef(null)

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
        setSearch('')
        setCustom('')
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const filtered = options.filter((o) => o.toLowerCase().includes(search.toLowerCase()))

  // Thêm hoặc xóa một giá trị khỏi danh sách đã chọn
  function toggle(client) {
    if (value.includes(client)) {
      onChange(value.filter((v) => v !== client))
    } else {
      onChange([...value, client])
    }
  }

  // Thêm giá trị custom do người dùng nhập
  function addCustom() {
    const val = custom.trim()
    if (val && !value.includes(val)) {
      onChange([...value, val])
    }
    setCustom('')
    setSearch('')
  }

  return (
    <div className="relative" ref={containerRef}>
      <div
        className="min-h-[38px] border rounded-lg px-3 py-1.5 text-sm cursor-pointer flex flex-wrap gap-1 items-center"
        onClick={() => setOpen(!open)}
      >
        {value.length === 0 && (
          <span className="text-gray-400">{placeholder}</span>
        )}
        {value.map((v) => (
          <span
            key={v}
            className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full"
          >
            {v}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); toggle(v) }}
              className="hover:text-blue-900 leading-none"
            >
              ×
            </button>
          </span>
        ))}
      </div>

      {open && (
        <div className="absolute z-50 mt-1 w-full bg-white border rounded-lg shadow-lg max-h-64 flex flex-col">
          <div className="p-2 border-b">
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-md px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-blue-400"
              placeholder="Tìm kiếm..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  if (search.trim() && !options.includes(search.trim())) {
                    addCustom()
                  }
                }
              }}
            />
          </div>
          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 && !search.trim() && (
              <p className="text-xs text-gray-400 text-center py-4">Chưa có client nào</p>
            )}
            {filtered.length === 0 && search.trim() && (
              <button
                type="button"
                onClick={addCustom}
                className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50"
              >
                + Thêm "{search.trim()}"
              </button>
            )}
            {filtered.map((o) => (
              <label
                key={o}
                className="flex items-center gap-2 px-3 py-2 text-sm cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={value.includes(o)}
                  onChange={() => toggle(o)}
                  className="rounded"
                />
                {o}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
