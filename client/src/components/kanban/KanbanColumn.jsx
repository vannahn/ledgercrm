// Một cột trong Kanban Board, hiển thị danh sách thẻ theo trạng thái
import { Droppable } from '@hello-pangea/dnd'
import KanbanCard from './KanbanCard'

// Cấu hình màu sắc và nhãn cho từng trạng thái
const columnConfig = {
  todo: { label: 'To Do', color: 'bg-gray-100 border-gray-300' },
  in_progress: { label: 'In Progress', color: 'bg-blue-50 border-blue-300' },
  review: { label: 'Review', color: 'bg-yellow-50 border-yellow-300' },
  done: { label: 'Done', color: 'bg-green-50 border-green-300' },
  cancel: { label: 'Cancel', color: 'bg-red-50 border-red-300' },
}

export default function KanbanColumn({ status, projects }) {
  const config = columnConfig[status] || columnConfig.todo

  return (
    <div className={`rounded-xl border p-3 ${config.color} flex flex-col min-h-[200px] min-w-[260px] lg:min-w-0 snap-start`}>
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="font-semibold text-sm text-gray-700">{config.label}</h3>
        <span className="text-xs font-medium text-gray-400 bg-white px-2 py-0.5 rounded-full">
          {projects.length}
        </span>
      </div>
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 space-y-2 min-h-[100px] max-h-[520px] overflow-y-auto rounded-lg p-1 transition-colors ${
              snapshot.isDraggingOver ? 'bg-blue-100/50' : ''
            }`}
          >
            {projects.map((project, index) => (
              <KanbanCard key={project._id} project={project} index={index} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}
