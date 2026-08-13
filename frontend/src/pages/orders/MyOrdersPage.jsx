import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import InfoRow from "../../components/common/InfoRow.jsx";
import { apiRequest } from "../../services/api.js";
import { formatCurrency, formatDateTime, formatOrderStatus } from "../../utils/format.js";

function MyOrdersPage() {
    const [orders, setOrders] = useState([]);

    // 1. STATE LƯU DỮ LIỆU TỔNG QUAN TỪ BACKEND
    const [summary, setSummary] = useState({ totalOrders: 0, totalSpent: 0 });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    // STATE BỘ LỌC TRẠNG THÁI & SẮP XẾP
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [sortOption, setSortOption] = useState("date_desc");

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Gọi đồng thời 2 API: Danh sách đơn hàng & Thống kê tổng quan
                const [ordersRes, summaryRes] = await Promise.all([
                    apiRequest("/orders"),
                    apiRequest("/orders/summary")
                ]);

                // Giải bọc nếu Backend trả về dạng ApiResponse { code, result: [...] }
                const ordersData = ordersRes?.result ?? ordersRes;
                const summaryData = summaryRes?.result ?? summaryRes;

                setOrders(Array.isArray(ordersData) ? ordersData : []);

                // Cập nhật State Summary nếu có dữ liệu
                if (summaryData) {
                    setSummary({
                        totalOrders: summaryData.totalOrders || 0,
                        totalSpent: summaryData.totalSpent || 0,
                    });
                }

                setError(null);
            } catch (err) {
                console.error("Error fetching order data", err);
                setError(err.message || "Không thể tải dữ liệu đơn hàng.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // LOGIC KẾT HỢP: LỌC TRẠNG THÁI -> SẮP XẾP KẾT QUẢ
    const getFilteredAndSortedOrders = () => {
        let filtered = [...orders];
        if (statusFilter !== "ALL") {
            filtered = filtered.filter(
                (order) => order.status?.toUpperCase() === statusFilter.toUpperCase()
            );
        }

        return filtered.sort((a, b) => {
            switch (sortOption) {
                case "date_desc":
                    if (a.createdAt && b.createdAt) {
                        return new Date(b.createdAt) - new Date(a.createdAt);
                    }
                    return b.id - a.id;
                case "date_asc":
                    if (a.createdAt && b.createdAt) {
                        return new Date(a.createdAt) - new Date(b.createdAt);
                    }
                    return a.id - b.id;
                case "price_desc":
                    return (b.totalAmount || 0) - (a.totalAmount || 0);
                case "price_asc":
                    return (a.totalAmount || 0) - (b.totalAmount || 0);
                default:
                    return 0;
            }
        });
    };

    function chuyenhuong(id) {
        navigate(`/myorders/details?id=${id}`);
    }

    if (loading) return <div className="loading-state">Đang tải dữ liệu đơn hàng...</div>;

    if (error) {
        return (
            <div className="page-container">
                <div className="error-message">{error}</div>
            </div>
        );
    }

    const processedOrders = getFilteredAndSortedOrders();

    return (
        <div className="page-container">
            {/* THANH TIÊU ĐỀ */}
            <div style={{ marginBottom: 16 }}>
                <h1 className="page-title" style={{ margin: 0 }}>Đơn hàng của tôi</h1>
                <p className="page-subtitle" style={{ margin: 0, marginTop: 4 }}>
                    Theo dõi trạng thái và hiệu suất mua sắm cá nhân
                </p>
            </div>

            {/* 2. KHU VỰC HIỂN THỊ THỐNG KÊ (2 DÒNG THÔNG TIN MỚI) */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 16,
                marginBottom: 24
            }}>
                {/* Thẻ 1: Tổng số đơn */}
                <div style={{
                    backgroundColor: "#fff",
                    border: "1px solid #f1f5f9",
                    borderRadius: 12,
                    padding: "16px 20px",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
                }}>
                    <div style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                        backgroundColor: "#eff6ff",
                        color: "#2563eb",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.25rem"
                    }}>
                        📦
                    </div>
                    <div>
                        <span style={{ fontSize: "0.8125rem", opacity: 0.7, display: "block" }}>
                            Tổng số đơn hàng
                        </span>
                        <strong style={{ fontSize: "1.25rem", color: "#0f172a" }}>
                            {summary.totalOrders} đơn
                        </strong>
                    </div>
                </div>

                {/* Thẻ 2: Tổng chi tiêu */}
                <div style={{
                    backgroundColor: "#fff",
                    border: "1px solid #f1f5f9",
                    borderRadius: 12,
                    padding: "16px 20px",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
                }}>
                    <div style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                        backgroundColor: "#fef3c7",
                        color: "#b45309",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.25rem"
                    }}>
                        💳
                    </div>
                    <div>
                        <span style={{ fontSize: "0.8125rem", opacity: 0.7, display: "block" }}>
                            Tổng số tiền đã thanh toán
                        </span>
                        <strong style={{ fontSize: "1.25rem", color: "#b45309" }}>
                            {formatCurrency(summary.totalSpent)}
                        </strong>
                    </div>
                </div>
            </div>

            {/* THANH BỘ LỌC KẾT HỢP (TRẠNG THÁI & SẮP XẾP) */}
            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
                {/* BỘ LỌC 1: THEO TRẠNG THÁI */}
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <label style={{ fontSize: "0.875rem", opacity: 0.8, whiteSpace: "nowrap" }}>Trạng thái:</label>
                    <select
                        className="form-input"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                    >
                        <option value="ALL">-- Tất cả trạng thái --</option>
                        <option value="PENDING">Chờ xử lý (Pending)</option>
                        <option value="CONFIRMED">Đã xác nhận (Confirmed)</option>
                        <option value="SHIPPING">Đang giao hàng (Shipping)</option>
                        <option value="COMPLETED">Hoàn thành (Completed)</option>
                        <option value="CANCELLED">Đã hủy (Cancelled)</option>
                    </select>
                </div>

                {/* BỘ LỌC 2: SẮP XẾP */}
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <label style={{ fontSize: "0.875rem", opacity: 0.8, whiteSpace: "nowrap" }}>Sắp xếp theo:</label>
                    <select
                        className="form-input"
                        value={sortOption}
                        onChange={(e) => setSortOption(e.target.value)}
                        style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                    >
                        <option value="date_desc">Mới nhất → Cũ nhất</option>
                        <option value="date_asc">Cũ nhất → Mới nhất</option>
                        <option value="price_desc">Tổng tiền: Cao → Thấp</option>
                        <option value="price_asc">Tổng tiền: Thấp → Cao</option>
                    </select>
                </div>
            </div>

            {/* HIỂN THỊ KẾT QUẢ DANH SÁCH */}
            {processedOrders.length === 0 ? (
                <div className="empty-state">
                    {orders.length === 0
                        ? "Bạn chưa có đơn hàng nào."
                        : "Không tìm thấy đơn hàng nào phù hợp với bộ lọc."}
                </div>
            ) : (
                processedOrders.map((order) => {
                    const statusClass = order.status ? order.status.toLowerCase() : "pending";

                    return (
                        <div key={order.id} className="order-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
                            <div className="info-card info-card--compact" style={{ flex: 1 }}>
                                <InfoRow label="Tổng tiền" value={formatCurrency(order.totalAmount)} />
                                <InfoRow label="Trạng thái">
                                    <span className={`order-status status--${statusClass}`}>
                                        {formatOrderStatus(order.status)}
                                    </span>
                                </InfoRow>
                                <InfoRow label="Người nhận" value={order.receiverName} />
                                <InfoRow label="Thời gian" value={formatDateTime(order.createdAt)} />
                            </div>
                            <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => chuyenhuong(order.id)}
                            >
                                Xem chi tiết
                            </button>
                        </div>
                    );
                })
            )}
        </div>
    );
}

export default MyOrdersPage;