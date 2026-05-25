// Trang Kanban Board – kéo thả để cập nhật trạng thái dự án
import useProjects from '../hooks/useProjects'
import KanbanBoard from '../components/kanban/KanbanBoard'
import toast from 'react-hot-toast'

export default function KanbanPage() {
  const { projects, loading, updateStatus } = useProjects()

  // Xử lý khi kéo thả thẻ sang cột khác: cập nhật trạng thái
  async function handleDragEnd(result) {
    if (!result.destination) return
    const { draggableId, destination } = result
    if (result.source.droppableId === destination.droppableId) return

    try {
      await updateStatus(draggableId, destination.droppableId)
      toast.success('Đã cập nhật tiến độ')
    } catch {
      toast.error('Lỗi cập nhật tiến độ')
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Đang tải...</div>
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Kanban Board</h1>
      <KanbanBoard projects={projects} onDragEnd={handleDragEnd} />
    </div>
  )
}
