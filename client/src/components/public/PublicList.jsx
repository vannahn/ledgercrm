// Bảng hiển thị dự án công khai cho khách hàng, cho phép cập nhật thanh toán
import { useState } from "react";

// Định dạng số tiền
function formatCurrency(amount) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(amount);
}

const statusLabels = {
    unpaid: { text: "Chưa TT", class: "text-red-600 bg-red-50" },
    partial: { text: "Một phần", class: "text-yellow-600 bg-yellow-50" },
    paid: { text: "Đã TT", class: "text-green-600 bg-green-50" },
};

export default function PublicList({ projects, onUpdate }) {
    const [selectedStatuses, setSelectedStatuses] = useState({});
    const [amountInputs, setAmountInputs] = useState({});

    if (!projects || projects.length === 0) {
        return (
            <div className="text-center py-12 text-gray-400 bg-white rounded-lg border">
                Không có dự án nào
            </div>
        );
    }

    // Lấy trạng thái đã chọn hoặc trạng thái hiện tại của dự án
    function getSelectedStatus(id) {
        return selectedStatuses[id] !== undefined
            ? selectedStatuses[id]
            : projects.find((p) => p._id === id)?.paymentStatus;
    }

    // Khi thay đổi trạng thái thanh toán, nếu không phải "partial" thì cập nhật ngay
    function handleStatusChange(id, value) {
        setSelectedStatuses((prev) => ({ ...prev, [id]: value }));
        if (value !== "partial") {
            onUpdate(id, value);
            setAmountInputs((prev) => ({ ...prev, [id]: "" }));
        }
    }

    // Xác nhận thanh toán một phần với số tiền nhập vào
    function handleConfirmPartial(id) {
        const val = Number(amountInputs[id]);
        const p = projects.find((x) => x._id === id);
        if (!p || val <= 0 || val > p.amount) return;
        onUpdate(id, "partial", val);
        setAmountInputs((prev) => ({ ...prev, [id]: "" }));
        setSelectedStatuses((prev) => ({ ...prev, [id]: undefined }));
    }

    return (
        <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
                <thead>
                    <tr className="bg-gray-50 border-b">
                        <th className="text-left px-4 py-3 font-medium text-gray-600">
                            #
                        </th>
                        <th className="text-left px-4 py-3 font-medium text-gray-600">
                            Dự án
                        </th>
                        <th className="text-right px-4 py-3 font-medium text-gray-600">
                            Số tiền
                        </th>
                        <th className="text-center px-4 py-3 font-medium text-gray-600">
                            Còn nợ
                        </th>
                        <th className="text-center px-4 py-3 font-medium text-gray-600">
                            Trạng thái
                        </th>
                        <th className="text-center px-4 py-3 font-medium text-gray-600 w-56">
                            Thao tác
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {projects.map((p, i) => {
                        const st =
                            statusLabels[p.paymentStatus] ||
                            statusLabels.unpaid;
                        const debt = p.amount - p.amountPaid;
                        const selStatus = getSelectedStatus(p._id);
                        return (
                            <tr
                                key={p._id}
                                className="border-b last:border-0 hover:bg-gray-50"
                            >
                                <td className="px-4 py-3 text-gray-400 text-xs text-center">
                                    {i + 1}
                                </td>
                                <td className="px-4 py-3">
                                    <div className="font-medium text-gray-800">
                                        {p.name}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        {p.client}
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-right text-gray-700">
                                    {formatCurrency(p.amount)}
                                </td>
                                <td className="px-4 py-3 text-center text-red-600 font-medium">
                                    {formatCurrency(debt)}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <span
                                        className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${st.class}`}
                                    >
                                        {st.text}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center justify-center gap-2">
                                        <select
                                            value={selStatus}
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    p._id,
                                                    e.target.value,
                                                )
                                            }
                                            className="text-xs border rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                                        >
                                            <option value="unpaid">
                                                Chưa TT
                                            </option>
                                            <option value="partial">
                                                Một phần
                                            </option>
                                            <option value="paid">Đã TT</option>
                                        </select>
                                        {selStatus === "partial" && (
                                            <div className="flex items-center gap-1">
                                                <input
                                                    type="number"
                                                    value={
                                                        amountInputs[p._id] ||
                                                        ""
                                                    }
                                                    onChange={(e) =>
                                                        setAmountInputs(
                                                            (prev) => ({
                                                                ...prev,
                                                                [p._id]:
                                                                    e.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                    placeholder="Nhập số tiền"
                                                    className="w-24 text-xs border rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                                    min="1"
                                                    max={p.amount}
                                                />
                                                <button
                                                    onClick={() =>
                                                        handleConfirmPartial(
                                                            p._id,
                                                        )
                                                    }
                                                    className="text-xs bg-blue-600 text-white px-2 py-1 rounded-md hover:bg-blue-700"
                                                >
                                                    OK
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
