import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api.js";
import { formatCurrency, formatDateTime, formatOrderStatus } from "../../utils/format.js";

function AdminOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // 1. STATE BỘ LỌC TRẠNG THÁI & SẮP XẾP
    const [statusFilter, setStatusFilter] = useState("ALL"); // "ALL", "PENDING", "CONFIRMED", "SHIPPING", "DELIVERED", "CANCELLED"
    const [sortOption, setSortOption] = useState("date_desc"); // Mặc định: Mới nhất -> Cũ nhất

    useEffect(() => {
        const getOrders = async () => {
            try {
                setLoading(true);
                const res = await apiRequest("/admin/orders");
                // Giải bọc nếu Backend trả về dạng ApiResponse { code, result: [...] }
                const data = res?.result ?? res;
                setOrders(Array.isArray(data) ? data : []);
                setError(null);
            } catch (err) {
                console.error("Error fetching admin orders", err);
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

    if (loading) return <div className="loading-state">Đang tải danh sách đơn hàng...</div>;

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    const processedOrders = getFilteredAndSortedOrders();

    return (
        <>
            {/* THANH TIÊU ĐỀ & HAI BỘ LỌC KẾT HỢP */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 16 }}>
                <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý đơn hàng</h2>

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
                            <option value="DELIVERED">Đã giao thành công (Delivered)</option>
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
                        ? "Chưa có đơn hàng nào."
                        : "Không tìm thấy đơn hàng nào phù hợp với bộ lọc."}
                </div>
            ) : (
                <table className="data-table">
                    <thead>
                    <tr>
                        <th>Mã đơn</th>
                        <th>Người nhận</th>
                        <th>Tổng tiền</th>
                        <th>Trạng thái</th>
                        <th>Thời gian</th>
                        <th>Thao tác</th>
                    </tr>
                    </thead>
                    <tbody>
                    {processedOrders.map(order => (
                        <tr key={order.id}>
                            <td>#{order.id}</td>
                            <td>{order.receiverName}</td>
                            <td style={{ fontWeight: 600 }}>{formatCurrency(order.totalAmount)}</td>
                            <td>
                                    <span className={`order-status status--${order.status?.toLowerCase()}`}>
                                        {formatOrderStatus(order.status)}
                                    </span>
                            </td>
                            <td>{formatDateTime(order.createdAt)}</td>
                            <td>
                                <Link to={`/admin/orders/${order.id}`} className="btn btn-outline btn-sm">Chi tiết</Link>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </>
    );
}

export default AdminOrdersPage;