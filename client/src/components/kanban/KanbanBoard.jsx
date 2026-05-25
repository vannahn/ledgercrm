// Bảng Kanban tổng thể: nhóm dự án theo trạng thái và hỗ trợ kéo thả
import { DragDropContext } from '@hello-pangea/dnd'
import KanbanColumn from './KanbanColumn'

const statuses = ['todo', 'in_progress', 'review', 'done', 'cancel']

export default function KanbanBoard({ projects, onDragEnd }) {
  // Nhóm dự án theo từng trạng thái
  const columns = statuses.map((status) => ({
    status,
    projects: (projects || []).filter((p) => p.status === status),
  }))

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex lg:grid lg:grid-cols-5 gap-4 overflow-x-auto pb-2 snap-x snap-mandatory lg:overflow-visible">
        {columns.map((col) => (
          <KanbanColumn
            key={col.status}
            status={col.status}
            projects={col.projects}
          />
        ))}
      </div>
    </DragDropContext>
  )
}
