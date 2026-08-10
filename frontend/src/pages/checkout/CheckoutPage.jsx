import { useEffect, useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import InfoRow from "../../components/common/InfoRow.jsx";
import { apiRequest } from "../../services/api.js";
import { formatCurrency } from "../../utils/format.js";

const BACKEND_BASE_URL = "http://localhost:8080";

function CheckoutPage() {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);

    const [receiverName, setReceiverName] = useState("");
    const [receiverPhone, setReceiverPhone] = useState("");
    const [shippingAddress, setShippingAddress] = useState("");
    const [error, setError] = useState("");

    const location = useLocation();
    const navigate = useNavigate();
    const rawCartItems = location.state?.cartitems || [];

    // Tính tổng tiền đơn hàng trực tiếp
    const totalAmount = rawCartItems.reduce((sum, item) => sum + ((item.price ?? 0) * item.quantity), 0);

    // TỰ ĐỘNG PRE-FILL THÔNG TIN TỪ /myprofile
    useEffect(() => {
        // Nếu vào trang này mà không có sản phẩm nào được truyền qua, đá về trang giỏ hàng
        if (rawCartItems.length === 0 && !order) {
            navigate("/cart");
            return;
        }

        const fetchCurrentUser = async () => {
            try {
                const res = await apiRequest("/myprofile");
                const userData = res?.result ?? res;

                if (userData) {
                    setReceiverName(userData.fullName || userData.username || "");
                    setReceiverPhone(userData.phone || "");
                }
            } catch (err) {
                console.warn("Không lấy được thông tin người dùng tự động:", err);
            }
        };

        fetchCurrentUser();
    }, [rawCartItems, order, navigate]);

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        if (rawCartItems.length === 0) return;
        if (!receiverName.trim() || !receiverPhone.trim() || !shippingAddress.trim()) {
            setError("Vui lòng điền đầy đủ thông tin giao nhận.");
            return;
        }

        setError("");
        setLoading(true);

        try {
            const formattedItems = rawCartItems.map(item => ({
                cartItemId: Number(item.cartItemId ?? item.id),
                quantity: Number(item.quantity)
            }));

            const payload = {
                items: formattedItems,
                receiverName: receiverName.trim(),
                receiverPhone: receiverPhone.trim(),
                shippingAddress: shippingAddress.trim()
            };

            const res = await apiRequest(`/orders`, {
                method: "POST",
                body: JSON.stringify(payload)
            });

            const data = res?.result ?? res;
            setOrder(data);
        } catch (err) {
            console.error("Checkout failed", err);
            setError(err.message || "Đặt hàng thất bại.");
        } finally {
            setLoading(false);
        }
    };

    const getFullImageUrl = (path) => {
        if (!path) return "";
        if (path.startsWith("http://") || path.startsWith("https://")) return path;
        return `${BACKEND_BASE_URL}/${path.replace(/^\//, "")}`;
    };

    return (
        <div className="page-container" style={{ maxWidth: 1080, margin: "0 auto" }}>
            <h1 className="page-title" style={{ marginBottom: 24 }}>Thanh toán đơn hàng</h1>

            {order?.id ? (
                /* GIAO DIỆN KHI ĐẶT HÀNG THÀNH CÔNG */
                <div className="success-message" style={{ textAlign: "center", maxWidth: 540, margin: "0 auto" }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
                    <h2 style={{ marginBottom: 20, fontSize: "1.5rem", fontWeight: 600 }}>
                        Đặt hàng thành công!
                    </h2>

                    <div className="info-card" style={{ textAlign: "left", marginBottom: 24 }}>
                        <InfoRow label="Mã đơn hàng" value={`#${order.id}`} />
                        <InfoRow label="Người nhận" value={order.receiverName} />
                        <InfoRow label="Số điện thoại" value={order.receiverPhone} />
                        <InfoRow label="Địa chỉ nhận" value={order.shippingAddress} />
                        <InfoRow label="Tổng tiền" value={formatCurrency(order.totalAmount)} />
                    </div>

                    <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                        <Link to="/myorders">
                            <button type="button" className="btn btn-primary">
                                Xem lịch sử đơn hàng
                            </button>
                        </Link>
                        <Link to="/">
                            <button type="button" className="btn btn-outline">
                                Tiếp tục mua sắm
                            </button>
                        </Link>
                    </div>
                </div>
            ) : (
                /* BỐ CỤC 2 CỘT: FORM THÔNG TIN (BÊN TRÁI) & TÓM TẮT SẢN PHẨM (BÊN PHẢI) */
                <div style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 28, alignItems: "start" }}>

                    {/* CỘT 1: FORM NHẬP THÔNG TIN GIAO HÀNG */}
                    <div className="card" style={{ padding: 28 }}>
                        <h2 className="section-title" style={{ marginBottom: 8, fontSize: "1.1rem" }}>Thông tin nhận hàng</h2>
                        <p style={{ color: "inherit", opacity: 0.7, fontSize: 13, marginBottom: 20 }}>
                            Thông tin tài khoản đã được tự động điền. Bạn có thể chỉnh sửa lại tên hoặc số điện thoại người nhận nếu cần.
                        </p>

                        {error && <div className="error-message" style={{ marginBottom: 16 }}>{error}</div>}

                        <form className="auth-form" onSubmit={handlePlaceOrder}>
                            <div className="form-group" style={{ marginBottom: 16 }}>
                                <label className="form-label">Họ tên người nhận *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Nhập tên người nhận..."
                                    value={receiverName}
                                    onChange={(e) => setReceiverName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group" style={{ marginBottom: 16 }}>
                                <label className="form-label">Số điện thoại người nhận *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Nhập số điện thoại..."
                                    value={receiverPhone}
                                    onChange={(e) => setReceiverPhone(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group" style={{ marginBottom: 24 }}>
                                <label className="form-label">Địa chỉ giao hàng *</label>
                                <textarea
                                    rows="3"
                                    className="form-input"
                                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                                    value={shippingAddress}
                                    onChange={(e) => setShippingAddress(e.target.value)}
                                    required
                                    autoFocus
                                    style={{ resize: "vertical", minHeight: 80 }}
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                                style={{
                                    width: "100%",
                                    padding: "12px 0",
                                    fontSize: "1rem",
                                    opacity: loading ? 0.7 : 1,
                                    cursor: loading ? "not-allowed" : "pointer"
                                }}
                            >
                                {loading ? "Đang xử lý..." : "Xác nhận đặt hàng"}
                            </button>
                        </form>
                    </div>

                    {/* CỘT 2: TÓM TẮT ĐƠN HÀNG */}
                    <div className="card" style={{ padding: 28 }}>
                        <h2 className="section-title" style={{ marginBottom: 18, fontSize: "1.15rem" }}>
                            Đơn hàng của bạn ({rawCartItems.length} sản phẩm)
                        </h2>

                        {/* Danh sách sản phẩm trong đơn */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxHeight: 320, overflowY: "auto", marginBottom: 20, paddingRight: 6 }}>
                            {rawCartItems.map((item, idx) => {
                                // 1. Giá bán thực tế lúc mua
                                const actualPrice = item.price ?? item.currentPrice ?? 0;

                                // 2. Giá gốc
                                const originalPrice = item.originalPrice ?? actualPrice;

                                // Có giảm giá nếu giá gốc lớn hơn giá bán thực tế
                                const hasDiscount = originalPrice > actualPrice && actualPrice > 0;

                                return (
                                    <div key={idx} style={{ display: "flex", gap: 14, alignItems: "center" }}>
                                        {item.imageUrl && (
                                            <img
                                                src={getFullImageUrl(item.imageUrl)}
                                                alt={item.bookTitle}
                                                style={{ width: 54, height: 72, objectFit: "cover", borderRadius: 4, border: "1px solid rgba(0,0,0,0.1)", flexShrink: 0 }}
                                            />
                                        )}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div className="book-card-title" style={{ fontSize: "0.9rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                {item.bookTitle || item.title || "Tên sách"}
                                            </div>
                                            <div style={{ fontSize: "0.825rem", opacity: 0.7, marginTop: 2 }}>
                                                Số lượng: <strong>{item.quantity}</strong>
                                            </div>

                                            {/* CHỈ HIỂN THỊ GIÁ BÁN HIỆN TẠI VÀ GẠCH NGANG GIÁ GỐC (BỎ BADGE -%) */}
                                            <div style={{ marginTop: 4 }}>
                                                {hasDiscount ? (
                                                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                                        <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "#c92127" }}>
                                                            {formatCurrency(actualPrice)}
                                                        </span>
                                                        <span style={{ fontSize: "0.78rem", color: "#9ca3af", textDecoration: "line-through" }}>
                                                            {formatCurrency(originalPrice)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <div style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                                                        {formatCurrency(actualPrice)}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Tổng cộng chi phí */}
                        <div style={{ borderTop: "1px solid rgba(0,0,0,0.1)", paddingTop: 16 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: "0.9rem" }}>
                                <span style={{ opacity: 0.8 }}>Tạm tính:</span>
                                <span>{formatCurrency(totalAmount)}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, fontSize: "0.9rem" }}>
                                <span style={{ opacity: 0.8 }}>Phí vận chuyển:</span>
                                <span style={{ fontWeight: 600, color: "#16a34a" }}>Miễn phí</span>
                            </div>

                            {/* HÀNG TỔNG THANH TOÁN */}
                            <div
                                style={{
                                    display: "flex",
                                    justify: "space-between",
                                    alignItems: "center",
                                    borderTop: "1px dashed rgba(0,0,0,0.1)",
                                    paddingTop: 14,
                                    marginTop: 4,
                                    width: "100%"
                                }}
                            >
                                <span className="section-title" style={{ fontSize: "1.05rem", margin: 0, flexShrink: 0 }}>
                                    Tổng thanh toán:
                                </span>

                                <span
                                    style={{
                                        fontSize: "0.95rem",
                                        fontWeight: 500,
                                        fontFamily: "inherit",
                                        color: "inherit",
                                        textAlign: "right",
                                        marginLeft: "auto"
                                    }}
                                >
                                    {formatCurrency(totalAmount)}
                                </span>
                            </div>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}

export default CheckoutPage;