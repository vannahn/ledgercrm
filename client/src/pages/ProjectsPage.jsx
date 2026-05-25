// Trang quản lý dự án: hiển thị danh sách, lọc, thêm/sửa/xóa, import Excel
import { useState, useEffect, useRef } from "react";
import api from "../api/client";
import useProjects from "../hooks/useProjects";
import useAuth from "../hooks/useAuth";
import toast from "react-hot-toast";

// Định dạng số tiền theo kiểu Việt Nam
function formatCurrency(val) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(val);
}

const defaultForm = {
    name: "",
    client: "",
    description: "",
    amount: "",
    paymentStatus: "unpaid",
    amountPaid: "0",
    targetMonth: new Date().getMonth() + 1,
    targetYear: new Date().getFullYear(),
    status: "todo",
    publicCode: "",
};

export default function ProjectsPage() {
    const { user: currentUser } = useAuth();
    const isRestricted = currentUser?.restrictedToClient?.length > 0;
    const fileInputRef = useRef(null);
    const [importing, setImporting] = useState(false);
    const {
        projects,
        pagination,
        loading,
        filters,
        setFilters,
        setPage,
        create,
        update,
        remove,
    } = useProjects();
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(defaultForm);
    const [years, setYears] = useState([]);

    // Lấy danh sách năm có dữ liệu để hiển thị trong dropdown
    useEffect(() => {
        api.get("/years")
            .then((res) => {
                const y = res.data.years;
                y.push(Math.max(...y, new Date().getFullYear()) + 1);
                setYears(y);
            })
            .catch(() => {});
    }, []);

    // Reset form về giá trị mặc định và đóng modal
    function resetForm() {
        setForm(defaultForm);
        setEditing(null);
        setShowForm(false);
    }

    // Mở modal tạo mới dự án
    function openCreate() {
        setForm(defaultForm);
        setEditing(null);
        setShowForm(true);
    }

    // Mở modal chỉnh sửa dự án, điền sẵn dữ liệu hiện tại
    function openEdit(p) {
        setForm({
            name: p.name,
            client: p.client,
            description: p.description || "",
            amount: p.amount.toString(),
            paymentStatus: p.paymentStatus,
            amountPaid: p.amountPaid.toString(),
            targetMonth: p.targetMonth,
            targetYear: p.targetYear,
            status: p.status,
            publicCode: p.publicCode || "",
        });
        setEditing(p._id);
        setShowForm(true);
    }

    // Xử lý lưu dự án (thêm mới hoặc cập nhật)
    async function handleSubmit(e) {
        e.preventDefault();
        const payload = {
            ...form,
            amount: Number(form.amount),
            amountPaid: Number(form.amountPaid),
            targetMonth: Number(form.targetMonth),
            targetYear: Number(form.targetYear),
        };
        try {
            if (editing) {
                await update(editing, payload);
            } else {
                await create(payload);
            }
            resetForm();
        } catch (err) {
            toast.error(err.response?.data?.message || "Error saving project");
        }
    }

    // Xóa dự án sau khi xác nhận
    async function handleDelete(id) {
        if (!window.confirm("Xóa dự án này?")) return;
        try {
            await remove(id);
        } catch {
            toast.error("Error deleting project");
        }
    }

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
                    Quản lý dự án
                </h1>
                {!isRestricted && (
                    <>
                        <div className="flex flex-row gap-2">
                            <button
                                onClick={openCreate}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 self-start"
                            >
                                + Thêm dự án
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                className="hidden"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    setImporting(true);
                                    try {
                                        const fd = new FormData();
                                        fd.append("file", file);
                                        const res = await api.post(
                                            "/import/excel",
                                            fd,
                                        );
                                        toast.success(
                                            `Import xong: ${res.data.created} tạo, ${res.data.skipped} bỏ qua`,
                                        );
                                        if (res.data.errors > 0) {
                                            toast.error(
                                                `${res.data.errors} lỗi`,
                                            );
                                        }
                                        fileInputRef.current.value = "";
                                        window.location.reload();
                                    } catch (err) {
                                        toast.error(
                                            err.response?.data?.message ||
                                                "Import failed",
                                        );
                                    } finally {
                                        setImporting(false);
                                    }
                                }}
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={importing}
                                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 self-start disabled:opacity-50"
                            >
                                {importing ? "Đang import..." : "Import Excel"}
                            </button>
                        </div>
                    </>
                )}
            </div>

            <div className="flex gap-3 mb-4 flex-wrap">
                <input
                    placeholder="Tìm kiếm..."
                    value={filters.search || ""}
                    onChange={(e) =>
                        setFilters((f) => ({ ...f, search: e.target.value }))
                    }
                    className="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[140px]"
                />
                <select
                    value={filters.status || ""}
                    onChange={(e) =>
                        setFilters((f) => ({
                            ...f,
                            status: e.target.value || undefined,
                        }))
                    }
                    className="border rounded-lg px-3 py-2 text-sm"
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="done">Done</option>
                    <option value="cancel">Cancel</option>
                </select>
                <select
                    value={filters.paymentStatus || ""}
                    onChange={(e) =>
                        setFilters((f) => ({
                            ...f,
                            paymentStatus: e.target.value || undefined,
                        }))
                    }
                    className="border rounded-lg px-3 py-2 text-sm"
                >
                    <option value="">Tất cả TT thanh toán</option>
                    <option value="unpaid">Chưa TT</option>
                    <option value="partial">TT một phần</option>
                    <option value="paid">Đã TT</option>
                </select>
                <select
                    value={filters.targetMonth || ""}
                    onChange={(e) =>
                        setFilters((f) => ({
                            ...f,
                            targetMonth: e.target.value || undefined,
                        }))
                    }
                    className="border rounded-lg px-3 py-2 text-sm"
                >
                    <option value="">Tất cả tháng</option>
                    {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                            Tháng {i + 1}
                        </option>
                    ))}
                </select>
                <select
                    value={filters.targetYear || ""}
                    onChange={(e) =>
                        setFilters((f) => ({
                            ...f,
                            targetYear: e.target.value || undefined,
                        }))
                    }
                    className="border rounded-lg px-3 py-2 text-sm"
                >
                    <option value="">Tất cả năm</option>
                    {years.map((y) => (
                        <option key={y} value={y}>
                            {y}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className="text-center py-12 text-gray-500">
                    Đang tải...
                </div>
            ) : (
                <>
                    <div className="bg-white rounded-xl border overflow-x-auto">
                        <table className="w-full text-sm min-w-[640px] whitespace-nowrap">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="text-center px-3 py-3 font-medium text-gray-600 w-10">
                                        #
                                    </th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                                        Tên
                                    </th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                                        Khách hàng
                                    </th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                                        Mã KH
                                    </th>
                                    <th className="text-right px-4 py-3 font-medium text-gray-600">
                                        Số tiền
                                    </th>
                                    <th className="text-center px-4 py-3 font-medium text-gray-600">
                                        TT Thanh toán
                                    </th>
                                    <th className="text-center px-4 py-3 font-medium text-gray-600">
                                        Tiến độ
                                    </th>
                                    <th className="text-center px-4 py-3 font-medium text-gray-600">
                                        Tháng
                                    </th>
                                    <th className="text-center px-4 py-3 font-medium text-gray-600">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {projects.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="text-center py-12 text-gray-400"
                                        >
                                            Chưa có dự án nào
                                        </td>
                                    </tr>
                                )}
                                {projects.map((p, idx) => (
                                    <tr
                                        key={p._id}
                                        className="border-b last:border-0 hover:bg-gray-50"
                                    >
                                        <td className="px-3 py-3 text-center text-gray-400 text-xs">
                                            {(pagination.page - 1) *
                                                pagination.limit +
                                                idx +
                                                1}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-gray-800">
                                            {p.name}
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">
                                            {p.client}
                                        </td>
                                        <td className="px-4 py-3 text-gray-500 text-xs">
                                            {p.publicCode || "—"}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {formatCurrency(p.amount)}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`text-xs font-medium px-2 py-1 rounded-full ${
                                                    p.paymentStatus === "paid"
                                                        ? "bg-green-100 text-green-700"
                                                        : p.paymentStatus ===
                                                            "partial"
                                                          ? "bg-yellow-100 text-yellow-700"
                                                          : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {p.paymentStatus === "paid"
                                                    ? "Đã TT"
                                                    : p.paymentStatus ===
                                                        "partial"
                                                      ? "Một phần"
                                                      : "Chưa TT"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`text-xs font-medium px-2 py-1 rounded-full ${
                                                    p.status === "done"
                                                        ? "bg-green-100 text-green-700"
                                                        : p.status === "review"
                                                          ? "bg-yellow-100 text-yellow-700"
                                                          : p.status ===
                                                              "in_progress"
                                                            ? "bg-blue-100 text-blue-700"
                                                            : p.status ===
                                                                "cancel"
                                                              ? "bg-red-100 text-red-700"
                                                              : "bg-gray-100 text-gray-600"
                                                }`}
                                            >
                                                {p.status === "todo"
                                                    ? "To Do"
                                                    : p.status === "in_progress"
                                                      ? "In Progress"
                                                      : p.status === "review"
                                                        ? "Review"
                                                        : p.status === "cancel"
                                                          ? "Cancel"
                                                          : "Done"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center text-gray-500">
                                            {p.targetMonth}/{p.targetYear}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => openEdit(p)}
                                                    className="text-blue-600 hover:underline text-xs"
                                                >
                                                    Sửa
                                                </button>
                                                {!isRestricted && (
                                                    <button
                                                        onClick={() =>
                                                            handleDelete(p._id)
                                                        }
                                                        className="text-red-600 hover:underline text-xs"
                                                    >
                                                        Xóa
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {pagination.totalPages > 1 && (
                        <div className="flex items-center justify-between mt-4 text-sm">
                            <span className="text-gray-500">
                                Trang {pagination.page}/{pagination.totalPages}{" "}
                                ({pagination.total} dự án)
                            </span>
                            <div className="flex gap-1">
                                <button
                                    onClick={() => setPage(pagination.page - 1)}
                                    disabled={pagination.page <= 1}
                                    className="px-3 py-1.5 border rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Trước
                                </button>
                                {Array.from(
                                    { length: pagination.totalPages },
                                    (_, i) => i + 1,
                                )
                                    .filter(
                                        (p) =>
                                            Math.abs(p - pagination.page) <=
                                                2 ||
                                            p === 1 ||
                                            p === pagination.totalPages,
                                    )
                                    .map((p, idx, arr) => (
                                        <span key={p} className="flex">
                                            {idx > 0 &&
                                                arr[idx - 1] !== p - 1 && (
                                                    <span className="px-2 py-1.5 text-gray-400">
                                                        ...
                                                    </span>
                                                )}
                                            <button
                                                onClick={() => setPage(p)}
                                                className={`px-3 py-1.5 border rounded-lg ${
                                                    p === pagination.page
                                                        ? "bg-blue-600 text-white border-blue-600"
                                                        : "hover:bg-gray-100"
                                                }`}
                                            >
                                                {p}
                                            </button>
                                        </span>
                                    ))}
                                <button
                                    onClick={() => setPage(pagination.page + 1)}
                                    disabled={
                                        pagination.page >= pagination.totalPages
                                    }
                                    className="px-3 py-1.5 border rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Sau
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {showForm && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto">
                        <h2 className="text-lg font-semibold mb-4">
                            {editing ? "Sửa dự án" : "Thêm dự án"}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {isRestricted && editing ? (
                                <div className="space-y-4">
                                    <p className="text-xs text-gray-500 bg-yellow-50 border rounded-lg p-3">
                                        Bạn chỉ được cập nhật trạng thái thanh
                                        toán
                                    </p>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            Trạng thái thanh toán
                                        </label>
                                        <select
                                            value={form.paymentStatus}
                                            onChange={(e) =>
                                                setForm((f) => ({
                                                    ...f,
                                                    paymentStatus:
                                                        e.target.value,
                                                }))
                                            }
                                            className="w-full border rounded-lg px-3 py-2 text-sm"
                                        >
                                            <option value="unpaid">
                                                Chưa TT
                                            </option>
                                            <option value="partial">
                                                TT một phần
                                            </option>
                                            <option value="paid">Đã TT</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            Đã thanh toán
                                        </label>
                                        <input
                                            type="number"
                                            value={form.amountPaid}
                                            onChange={(e) =>
                                                setForm((f) => ({
                                                    ...f,
                                                    amountPaid: e.target.value,
                                                }))
                                            }
                                            className="w-full border rounded-lg px-3 py-2 text-sm"
                                            min="0"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                                Tên dự án
                                            </label>
                                            <input
                                                value={form.name}
                                                onChange={(e) =>
                                                    setForm((f) => ({
                                                        ...f,
                                                        name: e.target.value,
                                                    }))
                                                }
                                                className="w-full border rounded-lg px-3 py-2 text-sm"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                                Khách hàng
                                            </label>
                                            <input
                                                value={form.client}
                                                onChange={(e) =>
                                                    setForm((f) => ({
                                                        ...f,
                                                        client: e.target.value,
                                                    }))
                                                }
                                                className="w-full border rounded-lg px-3 py-2 text-sm"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            Mô tả
                                        </label>
                                        <textarea
                                            value={form.description}
                                            onChange={(e) =>
                                                setForm((f) => ({
                                                    ...f,
                                                    description: e.target.value,
                                                }))
                                            }
                                            className="w-full border rounded-lg px-3 py-2 text-sm"
                                            rows={2}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                                Số tiền
                                            </label>
                                            <input
                                                type="number"
                                                value={form.amount}
                                                onChange={(e) =>
                                                    setForm((f) => ({
                                                        ...f,
                                                        amount: e.target.value,
                                                    }))
                                                }
                                                className="w-full border rounded-lg px-3 py-2 text-sm"
                                                min="0"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                                Trạng thái thanh toán
                                            </label>
                                            <select
                                                value={form.paymentStatus}
                                                onChange={(e) =>
                                                    setForm((f) => ({
                                                        ...f,
                                                        paymentStatus:
                                                            e.target.value,
                                                    }))
                                                }
                                                className="w-full border rounded-lg px-3 py-2 text-sm"
                                            >
                                                <option value="unpaid">
                                                    Chưa TT
                                                </option>
                                                <option value="partial">
                                                    TT một phần
                                                </option>
                                                <option value="paid">
                                                    Đã TT
                                                </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                                Đã thanh toán
                                            </label>
                                            <input
                                                type="number"
                                                value={form.amountPaid}
                                                onChange={(e) =>
                                                    setForm((f) => ({
                                                        ...f,
                                                        amountPaid:
                                                            e.target.value,
                                                    }))
                                                }
                                                className="w-full border rounded-lg px-3 py-2 text-sm"
                                                min="0"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                                Tháng
                                            </label>
                                            <input
                                                type="number"
                                                value={form.targetMonth}
                                                onChange={(e) =>
                                                    setForm((f) => ({
                                                        ...f,
                                                        targetMonth:
                                                            e.target.value,
                                                    }))
                                                }
                                                className="w-full border rounded-lg px-3 py-2 text-sm"
                                                min="1"
                                                max="12"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                                Năm
                                            </label>
                                            <input
                                                type="number"
                                                value={form.targetYear}
                                                onChange={(e) =>
                                                    setForm((f) => ({
                                                        ...f,
                                                        targetYear:
                                                            e.target.value,
                                                    }))
                                                }
                                                className="w-full border rounded-lg px-3 py-2 text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            Tiến độ
                                        </label>
                                        <select
                                            value={form.status}
                                            onChange={(e) =>
                                                setForm((f) => ({
                                                    ...f,
                                                    status: e.target.value,
                                                }))
                                            }
                                            className="w-full border rounded-lg px-3 py-2 text-sm"
                                        >
                                            <option value="todo">To Do</option>
                                            <option value="in_progress">
                                                In Progress
                                            </option>
                                            <option value="review">
                                                Review
                                            </option>
                                            <option value="done">Done</option>
                                            <option value="cancel">
                                                Cancel
                                            </option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            Mã công khai
                                        </label>
                                        <input
                                            type="text"
                                            value={form.publicCode}
                                            onChange={(e) =>
                                                setForm((f) => ({
                                                    ...f,
                                                    publicCode: e.target.value,
                                                }))
                                            }
                                            className="w-full border rounded-lg px-3 py-2 text-sm"
                                            placeholder="Để trống nếu không cần"
                                        />
                                    </div>
                                </>
                            )}
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                                >
                                    {editing ? "Cập nhật" : "Thêm"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
