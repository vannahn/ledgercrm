// Trang công khai cho khách hàng tra cứu dự án và thanh toán
import { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/client";
import PublicList from "../components/public/PublicList";
import toast from "react-hot-toast";

export default function PublicPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const codeFromUrl = searchParams.get("code") || "";
    const [code, setCode] = useState(codeFromUrl);
    const [data, setData] = useState(null);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Gọi API lấy danh sách dự án theo mã khách hàng
    const fetchProjects = useCallback(async (c) => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get(
                `/public/projects${c ? `?code=${c}` : ""}`,
            );
            if (res.data.projects.length === 0) {
                setError("Không tìm thấy dự án nào với mã này");
                setData(null);
            } else {
                setData(res.data);
                setTotal(res.data.total);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Không thể tải dữ liệu");
        } finally {
            setLoading(false);
        }
    }, []);

    // Tự động tải dự án nếu có code trên URL
    useEffect(() => {
        if (codeFromUrl) {
            setCode(codeFromUrl);
            fetchProjects(codeFromUrl);
        }
    }, [codeFromUrl, fetchProjects]);

    // Xử lý khi người dùng nhập mã và submit form
    function handleSubmit(e) {
        e.preventDefault();
        if (!code.trim()) return;
        setSearchParams({ code: code.trim() });
    }

    // Cập nhật trạng thái thanh toán từ phía khách hàng
    async function handleUpdate(id, paymentStatus, amountPaid) {
        try {
            const body = { paymentStatus };
            if (amountPaid !== undefined) body.amountPaid = amountPaid;
            await api.patch(`/public/projects/${id}/payment`, body);
            toast.success("Đã cập nhật trạng thái thanh toán");
            fetchProjects(codeFromUrl);
        } catch {
            toast.error("Lỗi cập nhật");
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-800">
                        LedgerCRM
                    </h1>
                    <Link
                        to="/login"
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                        Quản trị
                    </Link>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 py-8">
                {!codeFromUrl && (
                    <form
                        onSubmit={handleSubmit}
                        className="max-w-md mx-auto mb-8"
                    >
                        <h2 className="text-lg font-semibold text-gray-700 mb-4 text-center">
                            Nhập mã khách hàng
                        </h2>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="Nhập mã của bạn..."
                                className="flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                            >
                                Xem
                            </button>
                        </div>
                    </form>
                )}

                {loading && (
                    <div className="text-center py-12 text-gray-500">
                        Đang tải...
                    </div>
                )}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-center">
                        {error}
                    </div>
                )}
                {data && (
                    <>
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-gray-700">
                                Dự án chưa thanh toán - Tháng {data.month}/
                                {data.year}
                            </h2>
                            <p className="text-sm text-gray-500">
                                Tổng số: {data.count} dự án
                            </p>
                            <p className="text-sm text-gray-500">
                                Tổng số tiền cần thanh toán:{" "}
                                {new Intl.NumberFormat("vi-VN", {
                                    style: "currency",
                                    currency: "VND",
                                }).format(total)}
                            </p>
                        </div>
                        <PublicList
                            projects={data.projects}
                            onUpdate={handleUpdate}
                        />
                    </>
                )}
            </main>
        </div>
    );
}
