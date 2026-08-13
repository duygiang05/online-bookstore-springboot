import { useEffect, useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import InfoRow from "../../components/common/InfoRow.jsx";
import { apiRequest } from "../../services/api.js";
import { formatCurrency } from "../../utils/format.js";

const BACKEND_BASE_URL = "http://localhost:8080";

function CheckoutPage() {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);

    // Thông tin nhận hàng
    const [receiverName, setReceiverName] = useState("");
    const [receiverPhone, setReceiverPhone] = useState("");
    const [shippingAddress, setShippingAddress] = useState("");
    const [selectedAddressId, setSelectedAddressId] = useState(null);
    const [error, setError] = useState("");

    // State quản lý Sổ địa chỉ
    const [userAddresses, setUserAddresses] = useState([]);
    const [isChangeAddressModalOpen, setIsChangeAddressModalOpen] = useState(false);

    // State quản lý Modal Thêm Địa Chỉ Mới 2 Cấp ngay tại Checkout
    const [isAddAddressModalOpen, setIsAddAddressModalOpen] = useState(false);
    const [provinces, setProvinces] = useState([]);
    const [wards, setWards] = useState([]);
    const [loadingWards, setLoadingWards] = useState(false);
    const [submittingAddress, setSubmittingAddress] = useState(false);

    const [newAddressForm, setNewAddressForm] = useState({
        receiverName: "",
        phone: "",
        streetAddress: "",
        provinceCode: "",
        city: "",
        wardCode: "",
        ward: "",
        isDefault: false
    });

    const location = useLocation();
    const navigate = useNavigate();
    const rawCartItems = location.state?.cartitems || [];

    // Tính tổng tiền đơn hàng
    const totalAmount = rawCartItems.reduce((sum, item) => sum + ((item.price ?? 0) * item.quantity), 0);

    // TẢI SỔ ĐỊA CHỈ & THÔNG TIN USER
    const fetchCheckoutData = async () => {
        try {
            // 1. Tải sổ địa chỉ đã lưu
            const addrRes = await apiRequest("/user/addresses");
            const addrData = addrRes?.result ?? addrRes;
            const addressList = Array.isArray(addrData) ? addrData : [];
            setUserAddresses(addressList);

            if (addressList.length > 0) {
                // Ưu tiên chọn địa chỉ Mặc định (isDefault = true), nếu không chọn cái đầu tiên
                const defaultAddr = addressList.find(a => a.isDefault) || addressList[0];
                applyAddressToForm(defaultAddr);
            } else {
                // Nếu chưa lưu địa chỉ nào -> Lấy thông tinProfile tạm điền tên + sĐT
                const profileRes = await apiRequest("/myprofile");
                const userData = profileRes?.result ?? profileRes;
                if (userData) {
                    setReceiverName(userData.fullName || userData.username || "");
                    setReceiverPhone(userData.phone || "");
                }
            }
        } catch (err) {
            console.warn("Không lấy được thông tin sổ địa chỉ:", err);
        }
    };

    useEffect(() => {
        if (rawCartItems.length === 0 && !order) {
            navigate("/cart");
            return;
        }
        fetchCheckoutData();
    }, [rawCartItems, order, navigate]);

    // Gán thông tin địa chỉ chọn vào Form Thanh Toán
    const applyAddressToForm = (addr) => {
        setSelectedAddressId(addr.id);
        setReceiverName(addr.receiverName || "");
        setReceiverPhone(addr.phone || "");

        // Ghép chuỗi địa chỉ đầy đủ 2 cấp
        const fullAddr = [addr.streetAddress, addr.ward, addr.city].filter(Boolean).join(", ");
        setShippingAddress(fullAddr);
    };

    // Tải Tỉnh/Thành khi mở Modal Thêm mới
    const fetchProvinces = async () => {
        try {
            const res = await apiRequest("/locations/provinces");
            const data = res?.result ?? res;
            setProvinces(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Fetch provinces error", err);
        }
    };

    const handleOpenAddAddressModal = () => {
        setNewAddressForm({
            receiverName: receiverName || "",
            phone: receiverPhone || "",
            streetAddress: "",
            provinceCode: "",
            city: "",
            wardCode: "",
            ward: "",
            isDefault: userAddresses.length === 0
        });
        setWards([]);
        fetchProvinces();
        setIsChangeAddressModalOpen(false);
        setIsAddAddressModalOpen(true);
    };

    // CHỌN TỈNH -> LẤY PHƯỜNG/XÃ (2 CẤP)
    const handleProvinceChange = async (e) => {
        const pCode = e.target.value;
        const pName = e.target.options[e.target.selectedIndex].text;

        setNewAddressForm(prev => ({
            ...prev,
            provinceCode: pCode,
            city: pName,
            wardCode: "",
            ward: ""
        }));
        setWards([]);

        if (!pCode) return;

        try {
            setLoadingWards(true);
            const res = await apiRequest(`/locations/provinces/${pCode}/wards`);
            const data = res?.result ?? res;
            setWards(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Fetch wards error", err);
        } finally {
            setLoadingWards(false);
        }
    };

    // Lưu địa chỉ mới tạo từ Modal
    const handleSaveNewAddress = async (e) => {
        e.preventDefault();
        if (!newAddressForm.city || !newAddressForm.ward) {
            setError("Vui lòng chọn Tỉnh/Thành phố và Phường/Xã!");
            return;
        }

        try {
            setSubmittingAddress(true);
            const res = await apiRequest("/user/addresses", {
                method: "POST",
                body: JSON.stringify(newAddressForm)
            });
            const createdAddr = res?.result ?? res;

            setIsAddAddressModalOpen(false);
            await fetchCheckoutData(); // Tải lại danh sách
            if (createdAddr?.id) {
                applyAddressToForm(createdAddr);
            }
        } catch (err) {
            setError(err.message || "Lỗi khi lưu địa chỉ mới.");
        } finally {
            setSubmittingAddress(false);
        }
    };

    // Đặt hàng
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
                /* GIAO DIỆN ĐẶT HÀNG THÀNH CÔNG */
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
                /* BỐ CỤC 2 CỘT */
                <div style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 28, alignItems: "start" }}>

                    {/* CỘT 1: FORM NHẬP THÔNG TIN GIAO HÀNG */}
                    <div className="card" style={{ padding: 28 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                            <h2 className="section-title" style={{ margin: 0, fontSize: "1.1rem" }}>📍 Địa chỉ nhận hàng</h2>

                            {userAddresses.length > 0 && (
                                <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    onClick={() => setIsChangeAddressModalOpen(true)}
                                    style={{ fontSize: "0.85rem" }}
                                >
                                    Thay đổi địa chỉ
                                </button>
                            )}
                        </div>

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

                            <div className="form-group" style={{ marginBottom: 20 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <label className="form-label">Địa chỉ giao hàng chi tiết *</label>
                                    <button
                                        type="button"
                                        style={{ border: "none", background: "none", color: "#2563eb", cursor: "pointer", fontSize: "0.825rem", padding: 0 }}
                                        onClick={handleOpenAddAddressModal}
                                    >
                                        + Tạo địa chỉ 2 cấp mới
                                    </button>
                                </div>
                                <textarea
                                    rows="3"
                                    className="form-input"
                                    placeholder="Số nhà, tên đường, phường/xã, tỉnh/thành..."
                                    value={shippingAddress}
                                    onChange={(e) => setShippingAddress(e.target.value)}
                                    required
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

                        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxHeight: 320, overflowY: "auto", marginBottom: 20, paddingRight: 6 }}>
                            {rawCartItems.map((item, idx) => {
                                const actualPrice = item.price ?? item.currentPrice ?? 0;
                                const originalPrice = item.originalPrice ?? actualPrice;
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

                        <div style={{ borderTop: "1px solid rgba(0,0,0,0.1)", paddingTop: 16 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: "0.9rem" }}>
                                <span style={{ opacity: 0.8 }}>Tạm tính:</span>
                                <span>{formatCurrency(totalAmount)}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, fontSize: "0.9rem" }}>
                                <span style={{ opacity: 0.8 }}>Phí vận chuyển:</span>
                                <span style={{ fontWeight: 600, color: "#16a34a" }}>Miễn phí</span>
                            </div>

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

            {/* MODAL 1: CHỌN NHANH ĐỊA CHỈ ĐÃ LƯU */}
            {isChangeAddressModalOpen && (
                <div className="modal-overlay" onClick={() => setIsChangeAddressModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 540 }}>
                        <div className="modal-header">
                            <h3 style={{ margin: 0 }}>Chọn địa chỉ nhận hàng</h3>
                        </div>

                        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 12, padding: "16px 24px" }}>
                            {userAddresses.map((addr) => {
                                const isSelected = selectedAddressId === addr.id;
                                const fullAddr = [addr.streetAddress, addr.ward, addr.city].filter(Boolean).join(", ");

                                return (
                                    <div
                                        key={addr.id}
                                        onClick={() => {
                                            applyAddressToForm(addr);
                                            setIsChangeAddressModalOpen(false);
                                        }}
                                        style={{
                                            border: isSelected ? "2px solid #2563eb" : "1px solid #e2e8f0",
                                            borderRadius: 8,
                                            padding: 14,
                                            background: isSelected ? "#eff6ff" : "#fff",
                                            cursor: "pointer",
                                            transition: "all 0.15s ease"
                                        }}
                                    >
                                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                            <strong style={{ fontSize: "0.95rem", color: "#1e293b" }}>{addr.receiverName}</strong>
                                            <span style={{ color: "#64748b", fontSize: "0.85rem" }}>({addr.phone})</span>
                                            {addr.isDefault && (
                                                <span style={{ background: "#2563eb", color: "#fff", fontSize: "0.7rem", padding: "1px 8px", borderRadius: 10, fontWeight: 600 }}>
                                                    Mặc định
                                                </span>
                                            )}
                                        </div>
                                        <p style={{ margin: 0, color: "#475569", fontSize: "0.875rem" }}>{fullAddr}</p>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="modal-footer" style={{ padding: "12px 24px", display: "flex", justifyContent: "space-between" }}>
                            <button type="button" className="btn btn-outline btn-sm" onClick={handleOpenAddAddressModal}>
                                + Thêm địa chỉ mới
                            </button>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => setIsChangeAddressModalOpen(false)}>
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 2: THÊM ĐỊA CHỈ MỚI 2 CẤP TRỰC TIẾP */}
            {isAddAddressModalOpen && (
                <div className="modal-overlay" onClick={() => setIsAddAddressModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
                        <div className="modal-header">
                            <h3 style={{ margin: 0 }}>Thêm địa chỉ giao hàng 2 cấp</h3>
                        </div>

                        <form onSubmit={handleSaveNewAddress}>
                            <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 14, padding: "18px 24px" }}>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                    <div>
                                        <label className="form-label">Tên người nhận *</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={newAddressForm.receiverName}
                                            onChange={(e) => setNewAddressForm({ ...newAddressForm, receiverName: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="form-label">Số điện thoại *</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={newAddressForm.phone}
                                            onChange={(e) => setNewAddressForm({ ...newAddressForm, phone: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* CHỌN ĐỊA CHỈ 2 CẤP */}
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                    <div>
                                        <label className="form-label">Tỉnh / Thành phố *</label>
                                        <select
                                            className="form-input"
                                            value={newAddressForm.provinceCode}
                                            onChange={handleProvinceChange}
                                            required
                                        >
                                            <option value="" disabled>-- Chọn Tỉnh/Thành --</option>
                                            {provinces.map((p) => (
                                                <option key={p.code} value={p.code}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="form-label">Phường / Xã / Đặc khu *</label>
                                        <select
                                            className="form-input"
                                            value={newAddressForm.wardCode}
                                            onChange={(e) => {
                                                const wCode = e.target.value;
                                                const wName = e.target.options[e.target.selectedIndex].text;
                                                setNewAddressForm(prev => ({ ...prev, wardCode: wCode, ward: wName }));
                                            }}
                                            disabled={!wards.length || loadingWards}
                                            required
                                        >
                                            <option value="" disabled>
                                                {loadingWards ? "Đang tải..." : "-- Chọn Phường/Xã --"}
                                            </option>
                                            {wards.map((w) => (
                                                <option key={w.code} value={w.code}>{w.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="form-label">Số nhà, tên đường *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="VD: Số 123 Nguyễn Trãi"
                                        value={newAddressForm.streetAddress}
                                        onChange={(e) => setNewAddressForm({ ...newAddressForm, streetAddress: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="modal-footer" style={{ padding: "14px 24px", display: "flex", justifyContent: "flex-end", gap: 10 }}>
                                <button type="button" className="btn btn-outline" onClick={() => setIsAddAddressModalOpen(false)}>Hủy</button>
                                <button type="submit" className="btn btn-primary" disabled={submittingAddress}>
                                    {submittingAddress ? "Đang lưu..." : "Dùng địa chỉ này"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CheckoutPage;