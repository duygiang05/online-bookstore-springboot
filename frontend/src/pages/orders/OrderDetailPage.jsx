import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import BookCard from "../../components/common/BookCard.jsx";
import InfoRow from "../../components/common/InfoRow.jsx";
import { apiRequest } from "../../services/api.js";
import { formatCurrency, formatDateTime, formatOrderStatus } from "../../utils/format.js";

function OrderDetailPage() {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [url] = useSearchParams();

    const orderId = url.get("id");

    useEffect(() => {
        const getOrderDetails = async () => {
            if (!orderId) return;
            try {
                setLoading(true);
                const res = await apiRequest(`/orders/${orderId}`);
                // Giải bọc ApiResponse nếu backend trả về wrapper { result: ... }
                const data = res?.result ?? res;
                setOrder(data);
                setError(null);
            } catch (err) {
                console.error("Error fetching order details", err);
                setError(err.message || "Không thể tải chi tiết đơn hàng.");
            } finally {
                setLoading(false);
            }
        };
        getOrderDetails();
    }, [orderId]);

    if (loading) {
        return <div className="loading-state">Đang tải chi tiết đơn hàng...</div>;
    }

    if (error) {
        return (
            <div className="page-container">
                <Link to="/myorders" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>← Quay lại</Link>
                <div className="error-message">{error}</div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="page-container">
                <div className="empty-state">Không tìm thấy đơn hàng.</div>
            </div>
        );
    }

    // Chuẩn hóa statusClass để ghép class tô màu status--<status> chuẩn CSS
    const statusClass = order.status ? order.status.toLowerCase() : "pending";

    return (
        <div className="page-container">
            <Link to="/myorders" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>← Quay lại</Link>
            <h1 className="page-title">Chi tiết đơn hàng #{orderId}</h1>

            {/* THÔNG TIN TỔNG ĐƠN HÀNG */}
            <div className="info-card" style={{ marginBottom: 24 }}>
                <InfoRow label="Tổng tiền" value={formatCurrency(order.totalAmount)} />
                <InfoRow label="Trạng thái">
                    <span className={`order-status status--${statusClass}`}>
                        {formatOrderStatus(order.status)}
                    </span>
                </InfoRow>
                <InfoRow label="Người nhận" value={order.receiverName} />
                <InfoRow label="Số điện thoại" value={order.receiverPhone} />
                <InfoRow label="Địa chỉ" value={order.shippingAddress} />
                <InfoRow label="Thời gian" value={formatDateTime(order.createdAt)} />
            </div>

            <h2 className="section-title">Sản phẩm trong đơn</h2>
            {!order.items || order.items.length === 0 ? (
                <div className="empty-state">Không có sản phẩm nào trong đơn hàng này.</div>
            ) : (
                order.items.map(item => {
                    // Fallback hỗ trợ nếu BE trả bookResponse hoặc book/response
                    const currentBook = item.bookResponse || item.book || item.response || {};

                    return (
                        <div key={item.id} className="list-item-row" style={{ flexDirection: "column", alignItems: "stretch", marginBottom: 16 }}>
                            {/* 1. SNAPSHOT LÚC MUA (LẤY TỪ ORDER_ITEM DB) */}
                            <div className="info-card info-card--compact">
                                <InfoRow label="Số lượng" value={item.quantity} />
                                <InfoRow label="Giá lúc mua" value={formatCurrency(item.price)} />
                                <InfoRow label="Thành tiền" value={formatCurrency(item.subTotal ?? item.price * item.quantity)} />
                            </div>

                            {/* 2. BOOKCARD BÌNH THƯỜNG (FULL THÔNG TIN SÁCH HIỆN TẠI, TUYỆT ĐỐI KHÔNG TRUYỀN cart_quantity DỂ ẨN NÚT + -) */}
                            <BookCard
                                book={currentBook}
                                label="order"
                            />
                        </div>
                    );
                })
            )}
        </div>
    );
}

export default OrderDetailPage;