import { useState } from "react";

function formatCurrency(amount) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(amount);
}

const statusConfig = {
    unpaid: { label: "Chưa TT", class: "bg-red-100 text-red-700" },
    partial: { label: "TT một phần", class: "bg-yellow-100 text-yellow-700" },
    paid: { label: "Đã TT", class: "bg-green-100 text-green-700" },
};

export default function PublicCard({ project, onUpdate }) {
    const [selectedStatus, setSelectedStatus] = useState(project.paymentStatus);
    const [amountInput, setAmountInput] = useState("");
    const cfg = statusConfig[project.paymentStatus] || statusConfig.unpaid;
    const debt = project.amount - project.amountPaid;

    function handleStatusChange(value) {
        setSelectedStatus(value);
        setAmountInput("");
        if (value !== "partial") {
            onUpdate(project._id, value);
        }
    }

    function handleConfirmPartial() {
        const val = Number(amountInput);
        if (val <= 0 || val > project.amount) return;
        onUpdate(project._id, "partial", val);
    }

    return (
        <div className="bg-white rounded-lg border p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">
                        {project.name}
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {project.client}
                    </p>
                    {project.description && (
                        <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                            {project.description}
                        </p>
                    )}
                </div>
                <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${cfg.class}`}
                >
                    {cfg.label}
                </span>
            </div>
            <div className="mt-3 flex items-center gap-6 text-sm">
                <div>
                    <span className="text-gray-400">Tổng:</span>{" "}
                    <span className="font-semibold text-gray-700">
                        {formatCurrency(project.amount)}
                    </span>
                </div>
                {project.paymentStatus === "partial" && (
                    <div>
                        <span className="text-gray-400">Còn lại:</span>{" "}
                        <span className="font-semibold text-red-600">
                            {formatCurrency(debt)}
                        </span>
                    </div>
                )}
            </div>
            <div className="mt-3 pt-3 border-t flex items-center gap-2">
                <span className="text-xs text-gray-400">Đã thanh toán:</span>
                <select
                    value={selectedStatus}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="text-xs border rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                >
                    <option value="unpaid">Chưa TT</option>
                    <option value="partial">TT một phần</option>
                    <option value="paid">Đã TT</option>
                </select>
                {selectedStatus === "partial" && (
                    <div className="flex items-center gap-1 ml-2">
                        <input
                            type="number"
                            value={amountInput}
                            onChange={(e) => setAmountInput(e.target.value)}
                            placeholder="Số tiền"
                            className="w-28 text-xs border rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                            min="1"
                            max={project.amount}
                        />
                        <button
                            onClick={handleConfirmPartial}
                            className="text-xs bg-blue-600 text-white px-2 py-1 rounded-md hover:bg-blue-700"
                        >
                            Xác nhận
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
