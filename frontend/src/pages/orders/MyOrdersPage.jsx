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

    useEffect(() => {
        const getOrders = async () => {
            try {
                setLoading(true);
                const res = await apiRequest("/orders");
                // Giải bọc nếu Backend trả về dạng ApiResponse { code, result: [...] }
                const data = res?.result ?? res;
                const rawOrders = Array.isArray(data) ? data : [];

                // SẮP XẾP ĐƠN HÀNG MỚI NHẤT LÊN ĐẦU (MỚI -> CŨ)
                const sortedOrders = rawOrders.sort((a, b) => {
                    // Ưu tiên 1: Sắp xếp theo ngày tạo createdAt giảm dần
                    if (a.createdAt && b.createdAt) {
                        return new Date(b.createdAt) - new Date(a.createdAt);
                    }
                    // Ưu tiên 2: Nếu không có createdAt thì sắp xếp theo ID giảm dần
                    return b.id - a.id;
                });

                setOrders(sortedOrders);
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

    return (
        <div className="page-container">
            <h1 className="page-title">Đơn hàng của tôi</h1>
            <p className="page-subtitle">Theo dõi trạng thái đơn hàng</p>

            {orders.length === 0 ? (
                <div className="empty-state">Bạn chưa có đơn hàng nào.</div>
            ) : (
                orders.map((order) => {
                    // Lấy status dưới dạng chữ thường để khớp với class status--<status> trong CSS
                    const statusClass = order.status ? order.status.toLowerCase() : "pending";

                    return (
                        <div key={order.id} className="order-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
                            <div className="info-card info-card--compact" style={{ flex: 1 }}>
                                <InfoRow label="Tổng tiền" value={formatCurrency(order.totalAmount)} />
                                <InfoRow label="Trạng thái">
                                    {/* Ghép class order-status status--<status> để ăn theo CSS của bạn */}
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