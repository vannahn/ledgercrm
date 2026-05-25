// Thẻ dự án trong Kanban, có thể kéo thả được
import { Draggable } from "@hello-pangea/dnd";

// Định dạng tiền tệ VND
function formatCurrency(val) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(val);
}

const paymentColors = {
    unpaid: "bg-red-100 text-red-700",
    partial: "bg-yellow-100 text-yellow-700",
    paid: "bg-green-100 text-green-700",
};

const paymentLabels = {
    unpaid: "Chưa TT",
    partial: "Một phần",
    paid: "Đã TT",
};

export default function KanbanCard({ project, index }) {
    return (
        <Draggable draggableId={project._id} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`bg-white rounded-lg border p-3 shadow-sm transition-shadow ${
                        snapshot.isDragging
                            ? "shadow-lg ring-2 ring-blue-400"
                            : ""
                    }`}
                >
                    <h4 className="font-semibold text-gray-800 text-sm">
                        {project.name}
                    </h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                        {project.client}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                        <span className="text-xs font-semibold text-gray-700">
                            {formatCurrency(project.amount)}
                        </span>
                        <span
                            className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                                paymentColors[project.paymentStatus]
                            }`}
                        >
                            {paymentLabels[project.paymentStatus]}
                        </span>
                    </div>
                </div>
            )}
        </Draggable>
    );
}
