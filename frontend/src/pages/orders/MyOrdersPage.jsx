import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import InfoRow from "../../components/common/InfoRow.jsx";
import { apiRequest } from "../../services/api.js";
import { formatCurrency, formatDateTime, formatOrderStatus } from "../../utils/format.js";

function MyOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    // 1. STATE BỘ LỌC TRẠNG THÁI & SẮP XẾP (GIỐNG ADMIN)
    const [statusFilter, setStatusFilter] = useState("ALL"); // "ALL", "PENDING", "CONFIRMED", "SHIPPING", "COMPLETED", "CANCELLED"
    const [sortOption, setSortOption] = useState("date_desc"); // Mặc định: Mới nhất -> Cũ nhất

    useEffect(() => {
        const getOrders = async () => {
            try {
                setLoading(true);
                const res = await apiRequest("/orders");
                // Giải bọc nếu Backend trả về dạng ApiResponse { code, result: [...] }
                const data = res?.result ?? res;
                setOrders(Array.isArray(data) ? data : []);
                setError(null);
            } catch (err) {
                console.error("Error fetching orders", err);
                setError(err.message || "Không thể tải danh sách đơn hàng.");
            } finally {
                setLoading(false);
            }
        };
        getOrders();
    }, []);

    // 2. LOGIC KẾT HỢP: LỌC TRẠNG THÁI -> SẮP XẾP KẾT QUẢ
    const getFilteredAndSortedOrders = () => {
        // Bước 1: Lọc theo trạng thái
        let filtered = [...orders];
        if (statusFilter !== "ALL") {
            filtered = filtered.filter(
                (order) => order.status?.toUpperCase() === statusFilter.toUpperCase()
            );
        }

        // Bước 2: Sắp xếp danh sách đã lọc
        return filtered.sort((a, b) => {
            switch (sortOption) {
                case "date_desc": // Mới nhất -> Cũ nhất
                    if (a.createdAt && b.createdAt) {
                        return new Date(b.createdAt) - new Date(a.createdAt);
                    }
                    return b.id - a.id;
                case "date_asc": // Cũ nhất -> Mới nhất
                    if (a.createdAt && b.createdAt) {
                        return new Date(a.createdAt) - new Date(b.createdAt);
                    }
                    return a.id - b.id;
                case "price_desc": // Giá: Cao -> Thấp
                    return (b.totalAmount || 0) - (a.totalAmount || 0);
                case "price_asc": // Giá: Thấp -> Cao
                    return (a.totalAmount || 0) - (b.totalAmount || 0);
                default:
                    return 0;
            }
        });
    };

    function chuyenhuong(id) {
        navigate(`/myorders/details?id=${id}`);
    }

    if (loading) return <div className="loading-state">Đang tải danh sách đơn hàng...</div>;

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
            {/* THANH TIÊU ĐỀ & HAI BỘ LỌC KẾT HỢP */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 16 }}>
                <div>
                    <h1 className="page-title" style={{ margin: 0 }}>Đơn hàng của tôi</h1>
                    <p className="page-subtitle" style={{ margin: 0, marginTop: 4 }}>Theo dõi trạng thái đơn hàng</p>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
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