import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import BookCard from "../../components/common/BookCard.jsx";
import InfoRow from "../../components/common/InfoRow.jsx";
import { apiRequest } from "../../services/api.js";
import { formatCurrency, formatDateTime, formatOrderStatus } from "../../utils/format.js";

function AdminOrderDetailPage() {
    const { id } = useParams();

    // ==========================================
    // 1. DỮ LIỆU VÀ TRẠNG THÁI (STATES)
    // ==========================================
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // States phục vụ tiến trình cập nhật trạng thái đơn hàng
    const [updating, setUpdating] = useState(false);
    const [updateError, setUpdateError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // ==========================================
    // 2. FETCH CHI TIẾT ĐƠN HÀNG
    // ==========================================
    useEffect(() => {
        const getOrder = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const res = await apiRequest(`/orders/${id}`);

                // Giải bọc ApiResponse nếu backend sử dụng định dạng wrapper { result: ... }
                const orderData = res?.result ?? res;
                setOrder(orderData);
                setError(null);
            } catch (err) {
                console.error("Error fetching order detail", err);
                setError(err.message || "Không thể tải chi tiết đơn hàng.");
            } finally {
                setLoading(false);
            }
        };
        getOrder();
    }, [id]);

    // ==========================================
    // 3. XỬ LÝ CẬP NHẬT TRẠNG THÁI (ADMIN ACTION)
    // ==========================================
    const handleStatusChange = async (nextStatus) => {
        try {
            setUpdating(true);
            setUpdateError("");
            setSuccessMessage("");

            /**
             * Khớp với AdminOrderController:
             * Endpoint: PATCH /admin/orders/{id}/status
             * Request Body: UpdateOrderStatusRequest { status: OrderStatus }
             */
            const res = await apiRequest(`/admin/orders/${id}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status: nextStatus }),
            });

            // Lấy dữ liệu trả về sau bọc ApiResponse
            const updatedOrder = res?.result ?? res;

            setOrder(updatedOrder);
            setSuccessMessage(`Đã cập nhật trạng thái đơn hàng thành: ${formatOrderStatus(nextStatus)}`);
        } catch (err) {
            console.error("Error updating order status", err);
            setUpdateError(err.message || "Cập nhật trạng thái thất bại. Vui lòng kiểm tra lại!");
        } finally {
            setUpdating(false);
        }
    };

    // ==========================================
    // 4. MÀN HÌNH CHỜ (LOADING) VÀ BÁO LỖI (ERROR)
    // ==========================================
    if (loading) return <div className="loading-state">Đang tải chi tiết đơn hàng...</div>;

    if (error) {
        return (
            <>
                <Link to="/admin/orders" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>← Quay lại</Link>
                <div className="error-message">{error}</div>
            </>
        );
    }

    if (!order) {
        return <div className="empty-state">Không tìm thấy đơn hàng.</div>;
    }

    // ==========================================
    // 5. GIAO DIỆN CHÍNH (RENDER)
    // ==========================================
    return (
        <>
            <Link to="/admin/orders" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
                ← Quay lại danh sách
            </Link>

            <h2 className="admin-page-title">Đơn hàng #{order.id}</h2>

            {/* Thông báo phản hồi thao tác */}
            {updateError && <div className="error-message" style={{ marginBottom: 16 }}>{updateError}</div>}
            {successMessage && <div className="success-message" style={{ marginBottom: 16 }}>{successMessage}</div>}

            {/* Khối thông tin chung đơn hàng */}
            <div className="info-card" style={{ marginBottom: 24 }}>
                <InfoRow label="Tổng tiền" value={formatCurrency(order.totalAmount)} />

                <InfoRow label="Trạng thái">
                    <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                        {/* Badge màu sắc trạng thái */}
                        <span className={`order-status status--${order.status?.toLowerCase()}`}>
                            {formatOrderStatus(order.status)}
                        </span>

                        {/*
                          * Các nút thao tác điều hướng trạng thái theo Finite State Machine của backend:
                          * PENDING   -> CONFIRMED / CANCELLED
                          * CONFIRMED -> SHIPPING
                          * SHIPPING  -> COMPLETED
                        */}
                        {order.status === "PENDING" && (
                            <div style={{ display: "flex", gap: 8 }}>
                                <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    disabled={updating}
                                    onClick={() => handleStatusChange("CONFIRMED")}
                                >
                                    {updating ? "Đang xử lý..." : "Xác nhận đơn"}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger btn-sm"
                                    disabled={updating}
                                    onClick={() => handleStatusChange("CANCELLED")}
                                >
                                    Hủy đơn
                                </button>
                            </div>
                        )}

                        {order.status === "CONFIRMED" && (
                            <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                disabled={updating}
                                onClick={() => handleStatusChange("SHIPPING")}
                            >
                                {updating ? "Đang xử lý..." : "Giao hàng"}
                            </button>
                        )}

                        {order.status === "SHIPPING" && (
                            <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                disabled={updating}
                                onClick={() => handleStatusChange("COMPLETED")}
                            >
                                {updating ? "Đang xử lý..." : "Hoàn thành đơn"}
                            </button>
                        )}
                    </div>
                </InfoRow>

                <InfoRow label="Người nhận" value={order.receiverName} />
                <InfoRow label="Số điện thoại" value={order.receiverPhone} />
                <InfoRow label="Địa chỉ" value={order.shippingAddress} />
                <InfoRow label="Thời gian" value={formatDateTime(order.createdAt)} />
            </div>

            {/* Khối danh sách sản phẩm */}
            <h3 className="section-title">Sản phẩm trong đơn</h3>
            {!order.items || order.items.length === 0 ? (
                <div className="empty-state">Không có sản phẩm nào trong đơn hàng này.</div>
            ) : (
                order.items.map(item => (
                    <div key={item.id} className="list-item-row" style={{ flexDirection: "column", alignItems: "stretch", marginBottom: 16 }}>
                        <div className="info-card info-card--compact">
                            <InfoRow label="Số lượng" value={item.quantity} />
                            <InfoRow label="Giá lúc mua" value={formatCurrency(item.price)} />
                            <InfoRow label="Thành tiền" value={formatCurrency(item.subTotal ?? item.price * item.quantity)} />
                        </div>
                        <BookCard
                            book={{
                                id: item.bookId,
                                title: item.bookTitle,
                                imageUrl: item.imageUrl,
                                price: item.price,
                            }}
                            label="order"
                        />
                    </div>
                ))
            )}
        </>
    );
}

export default AdminOrderDetailPage;