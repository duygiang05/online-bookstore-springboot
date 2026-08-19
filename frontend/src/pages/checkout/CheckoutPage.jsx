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

    // State quản lý Voucher
    const [availableVouchers, setAvailableVouchers] = useState([]);
    const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
    const [activeVoucherTab, setActiveVoucherTab] = useState("SHIPPING"); // "SHIPPING" hoặc "ORDER"
    const [manualCodeInput, setManualCodeInput] = useState("");

    const [selectedShippingVoucher, setSelectedShippingVoucher] = useState(null); // Mã ship
    const [selectedOrderVoucher, setSelectedOrderVoucher] = useState(null);       // Mã giảm sách

    const [shippingDiscount, setShippingDiscount] = useState(0);
    const [orderDiscount, setOrderDiscount] = useState(0);
    const [voucherLoading, setVoucherLoading] = useState(false);
    const [voucherError, setVoucherError] = useState("");
    const [shippingFee] = useState(30000); // Phí ship mặc định 30.000 VNĐ

    // Sổ địa chỉ & Modal thêm địa chỉ
    const [userAddresses, setUserAddresses] = useState([]);
    const [isChangeAddressModalOpen, setIsChangeAddressModalOpen] = useState(false);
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

    const totalAmount = rawCartItems.reduce((sum, item) => sum + ((item.price ?? item.currentPrice ?? 0) * item.quantity), 0);
    const finalPayment = Math.max(0, totalAmount - orderDiscount) + Math.max(0, shippingFee - shippingDiscount);

    // TẢI DỮ LIỆU BAN ĐẦU
    const fetchCheckoutData = async () => {
        try {
            // 1. Tải sổ địa chỉ
            const addrRes = await apiRequest("/user/addresses");
            const addrData = addrRes?.data ?? addrRes?.result ?? addrRes;
            const addressList = Array.isArray(addrData) ? addrData : [];
            setUserAddresses(addressList);

            if (addressList.length > 0) {
                const defaultAddr = addressList.find(a => a.isDefault) || addressList[0];
                applyAddressToForm(defaultAddr);
            } else {
                const profileRes = await apiRequest("/myprofile");
                const userData = profileRes?.data ?? profileRes?.result ?? profileRes;
                if (userData) {
                    setReceiverName(userData.fullName || userData.username || "");
                    setReceiverPhone(userData.phone || "");
                }
            }

            // 2. Tải danh sách Voucher từ backend (chuẩn hóa bóc tách response)
            const voucherRes = await apiRequest("/vouchers");
            const vData = voucherRes?.data ?? voucherRes?.result ?? voucherRes;
            setAvailableVouchers(Array.isArray(vData) ? vData : []);

        } catch (err) {
            console.warn("Lỗi tải dữ liệu ban đầu:", err);
        }
    };

    useEffect(() => {
        if (rawCartItems.length === 0 && !order) {
            navigate("/cart");
            return;
        }
        fetchCheckoutData();
    }, [rawCartItems, order, navigate]);

    const applyAddressToForm = (addr) => {
        setSelectedAddressId(addr.id);
        setReceiverName(addr.receiverName || "");
        setReceiverPhone(addr.phone || "");
        const fullAddr = [addr.streetAddress, addr.ward, addr.city].filter(Boolean).join(", ");
        setShippingAddress(fullAddr);
    };

    const fetchProvinces = async () => {
        try {
            const res = await apiRequest("/locations/provinces");
            const data = res?.data ?? res?.result ?? res;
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
            const data = res?.data ?? res?.result ?? res;
            setWards(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Fetch wards error", err);
        } finally {
            setLoadingWards(false);
        }
    };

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
            const createdAddr = res?.data ?? res?.result ?? res;

            setIsAddAddressModalOpen(false);
            await fetchCheckoutData();
            if (createdAddr?.id) {
                applyAddressToForm(createdAddr);
            }
        } catch (err) {
            setError(err.message || "Lỗi khi lưu địa chỉ mới.");
        } finally {
            setSubmittingAddress(false);
        }
    };

    // ================= XỬ LÝ PREVIEW VOUCHER =================
    const callPreviewVouchers = async (shippingCode, orderCode) => {
        const codes = [shippingCode, orderCode].filter(Boolean);

        if (codes.length === 0) {
            setSelectedShippingVoucher(null);
            setSelectedOrderVoucher(null);
            setShippingDiscount(0);
            setOrderDiscount(0);
            return;
        }

        setVoucherLoading(true);
        setVoucherError("");

        try {
            const res = await apiRequest("/vouchers/checkout-preview", {
                method: "POST",
                body: JSON.stringify({
                    orderAmount: totalAmount,
                    shippingFee: shippingFee,
                    voucherCodes: codes
                })
            });

            const previewData = res?.data ?? res?.result ?? res;
            setOrderDiscount(previewData.orderDiscount ?? 0);
            setShippingDiscount(previewData.shippingDiscount ?? 0);

            const applied = previewData.appliedVouchers ?? [];
            const shipV = applied.find(v => v.category === "SHIPPING_DISCOUNT");
            const ordV = applied.find(v => v.category === "ORDER_DISCOUNT");

            setSelectedShippingVoucher(shipV ? { code: shipV.code, discountAmount: shipV.discountAmount, title: shipV.title } : null);
            setSelectedOrderVoucher(ordV ? { code: ordV.code, discountAmount: ordV.discountAmount, title: ordV.title } : null);

        } catch (err) {
            setVoucherError(err.message || "Không thể áp dụng mã này.");
        } finally {
            setVoucherLoading(false);
        }
    };

    const handleSelectVoucher = (v) => {
        // Hỗ trợ cả 2 tên trường category hoặc voucherCategory từ backend
        const cat = v.category || v.voucherCategory;

        if (cat === "SHIPPING_DISCOUNT") {
            const isCurrent = selectedShippingVoucher?.code === v.code;
            const newShipCode = isCurrent ? null : v.code;
            callPreviewVouchers(newShipCode, selectedOrderVoucher?.code);
        } else {
            const isCurrent = selectedOrderVoucher?.code === v.code;
            const newOrderCode = isCurrent ? null : v.code;
            callPreviewVouchers(selectedShippingVoucher?.code, newOrderCode);
        }
    };

    const handleApplyManualCode = async () => {
        const code = manualCodeInput.trim().toUpperCase();
        if (!code) return;

        if (activeVoucherTab === "SHIPPING") {
            await callPreviewVouchers(code, selectedOrderVoucher?.code);
        } else {
            await callPreviewVouchers(selectedShippingVoucher?.code, code);
        }
        setManualCodeInput("");
    };

    // ================= ĐẶT HÀNG =================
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

            const voucherCodes = [selectedShippingVoucher?.code, selectedOrderVoucher?.code].filter(Boolean);

            const payload = {
                items: formattedItems,
                receiverName: receiverName.trim(),
                receiverPhone: receiverPhone.trim(),
                shippingAddress: shippingAddress.trim(),
                shippingFee: shippingFee,
                voucherCodes: voucherCodes
            };

            const res = await apiRequest(`/orders`, {
                method: "POST",
                body: JSON.stringify(payload)
            });

            const data = res?.data ?? res?.result ?? res;
            setOrder(data);

            window.dispatchEvent(new Event("notification-updated"));
            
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

    // Lọc danh sách an toàn với cả 2 tên trường category / voucherCategory
    const shippingVouchers = availableVouchers.filter(v => (v.category || v.voucherCategory) === "SHIPPING_DISCOUNT");
    const orderVouchers = availableVouchers.filter(v => (v.category || v.voucherCategory) === "ORDER_DISCOUNT");

    // Đếm tổng số voucher đang chọn
    const appliedCount = (selectedShippingVoucher ? 1 : 0) + (selectedOrderVoucher ? 1 : 0);

    return (
        <div className="page-container" style={{ maxWidth: 1080, margin: "0 auto" }}>
            <h1 className="page-title" style={{ marginBottom: 24 }}>Thanh toán đơn hàng</h1>

            {order?.id ? (
                /* GIAO DIỆN ĐẶT HÀNG THÀNH CÔNG */
                <div className="success-message" style={{ textAlign: "center", maxWidth: 540, margin: "0 auto" }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
                    <h2 style={{ marginBottom: 20, fontSize: "1.5rem", fontWeight: 600 }}>Đặt hàng thành công!</h2>

                    <div className="info-card" style={{ textAlign: "left", marginBottom: 24 }}>
                        <InfoRow label="Mã đơn hàng" value={`#${order.id}`} />
                        <InfoRow label="Người nhận" value={order.receiverName} />
                        <InfoRow label="Số điện thoại" value={order.receiverPhone} />
                        <InfoRow label="Địa chỉ nhận" value={order.shippingAddress} />
                        <InfoRow label="Tổng thanh toán" value={formatCurrency(order.totalAmount)} />
                    </div>

                    <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                        <Link to="/myorders"><button type="button" className="btn btn-primary">Xem đơn hàng</button></Link>
                        <Link to="/"><button type="button" className="btn btn-outline">Tiếp tục mua sắm</button></Link>
                    </div>
                </div>
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 440px", gap: 28, alignItems: "start" }}>

                    {/* CỘT 1: FORM NHẬN HÀNG */}
                    <div className="card" style={{ padding: 28 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                            <h2 className="section-title" style={{ margin: 0, fontSize: "1.1rem" }}>📍 Địa chỉ nhận hàng</h2>
                            {userAddresses.length > 0 && (
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => setIsChangeAddressModalOpen(true)}>
                                    Thay đổi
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
                                    value={receiverName}
                                    onChange={(e) => setReceiverName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group" style={{ marginBottom: 16 }}>
                                <label className="form-label">Số điện thoại *</label>
                                <input
                                    type="text"
                                    className="form-input"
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
                                        + Thêm địa chỉ mới
                                    </button>
                                </div>
                                <textarea
                                    rows="3"
                                    className="form-input"
                                    value={shippingAddress}
                                    onChange={(e) => setShippingAddress(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                                style={{ width: "100%", padding: "12px 0", fontSize: "1rem" }}
                            >
                                {loading ? "Đang xử lý..." : "Xác nhận đặt hàng"}
                            </button>
                        </form>
                    </div>

                    {/* CỘT 2: TÓM TẮT ĐƠN HÀNG VÀ CHỈ 1 Ô CHỌN VOUCHER */}
                    <div className="card" style={{ padding: 28 }}>
                        <h2 className="section-title" style={{ marginBottom: 18, fontSize: "1.15rem" }}>
                            Đơn hàng ({rawCartItems.length} sản phẩm)
                        </h2>

                        {/* DANH SÁCH SÁCH */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 14, maxHeight: 220, overflowY: "auto", marginBottom: 18 }}>
                            {rawCartItems.map((item, idx) => (
                                <div key={idx} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                                    {item.imageUrl && (
                                        <img
                                            src={getFullImageUrl(item.imageUrl)}
                                            alt={item.bookTitle}
                                            style={{ width: 44, height: 60, objectFit: "cover", borderRadius: 4 }}
                                        />
                                    )}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: "0.875rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                            {item.bookTitle || item.title}
                                        </div>
                                        <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Số lượng: {item.quantity}</div>
                                        <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "#c92127" }}>
                                            {formatCurrency(item.price ?? item.currentPrice ?? 0)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* ================= DUY NHẤT 1 Ô CHỌN VOUCHER TỔNG ================= */}
                        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 16, marginBottom: 16 }}>
                            <div
                                onClick={() => {
                                    setVoucherError("");
                                    setIsVoucherModalOpen(true);
                                }}
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    cursor: "pointer",
                                    padding: "10px 14px",
                                    borderRadius: 8,
                                    border: appliedCount > 0 ? "1px solid #bfdbfe" : "1px dashed #cbd5e1",
                                    background: appliedCount > 0 ? "#eff6ff" : "#f8fafc"
                                }}
                            >
                                <span style={{ fontSize: "0.9rem", fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
                                    🎟️ BookStore Voucher
                                </span>
                                <span style={{ fontSize: "0.85rem", color: "#2563eb", fontWeight: 600 }}>
                                    {appliedCount > 0 ? `Đã chọn ${appliedCount} mã >` : "Chọn hoặc nhập mã >"}
                                </span>
                            </div>

                            {/* Tags hiển thị mã đã chọn */}
                            {appliedCount > 0 && (
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                                    {selectedShippingVoucher && (
                                        <span style={{ background: "#dbeafe", color: "#1e40af", padding: "3px 8px", borderRadius: 6, fontSize: "0.75rem", display: "inline-flex", alignItems: "center", gap: 4 }}>
                                            🚚 {selectedShippingVoucher.code} (-{formatCurrency(selectedShippingVoucher.discountAmount)})
                                            <b style={{ cursor: "pointer", marginLeft: 2 }} onClick={() => callPreviewVouchers(null, selectedOrderVoucher?.code)}>✕</b>
                                        </span>
                                    )}
                                    {selectedOrderVoucher && (
                                        <span style={{ background: "#fef3c7", color: "#92400e", padding: "3px 8px", borderRadius: 6, fontSize: "0.75rem", display: "inline-flex", alignItems: "center", gap: 4 }}>
                                            🏷️ {selectedOrderVoucher.code} (-{formatCurrency(selectedOrderVoucher.discountAmount)})
                                            <b style={{ cursor: "pointer", marginLeft: 2 }} onClick={() => callPreviewVouchers(selectedShippingVoucher?.code, null)}>✕</b>
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* BẢNG KÊ TIỀN RÕ RÀNG */}
                        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 14 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.875rem" }}>
                                <span style={{ color: "#64748b" }}>Tiền sách (tạm tính):</span>
                                <span>{formatCurrency(totalAmount)}</span>
                            </div>

                            {orderDiscount > 0 && (
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.875rem", color: "#16a34a" }}>
                                    <span>Giảm giá tiền sách:</span>
                                    <span>-{formatCurrency(orderDiscount)}</span>
                                </div>
                            )}

                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.875rem" }}>
                                <span style={{ color: "#64748b" }}>Phí vận chuyển:</span>
                                <span>{formatCurrency(shippingFee)}</span>
                            </div>

                            {shippingDiscount > 0 && (
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.875rem", color: "#16a34a" }}>
                                    <span>Giảm phí vận chuyển:</span>
                                    <span>-{formatCurrency(shippingDiscount)}</span>
                                </div>
                            )}

                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px dashed #cbd5e1", paddingTop: 12, marginTop: 6 }}>
                                <span style={{ fontSize: "1rem", fontWeight: 600 }}>Tổng thanh toán:</span>
                                <span style={{ fontSize: "1.2rem", fontWeight: 700, color: "#c92127" }}>
                                    {formatCurrency(finalPayment)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= MODAL CHỌN VOUCHER (CHIA 2 TABS) ================= */}
            {isVoucherModalOpen && (
                <div className="modal-overlay" onClick={() => setIsVoucherModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520, borderRadius: 12 }}>

                        {/* HEADER & 2 TABS */}
                        <div style={{ borderBottom: "1px solid #e2e8f0" }}>
                            <div style={{ padding: "16px 20px 10px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Chọn Voucher Giảm Giá</h3>
                                <button type="button" onClick={() => setIsVoucherModalOpen(false)} style={{ border: "none", background: "none", fontSize: "1.2rem", cursor: "pointer" }}>✕</button>
                            </div>

                            <div style={{ display: "flex" }}>
                                <button
                                    type="button"
                                    onClick={() => { setActiveVoucherTab("SHIPPING"); setVoucherError(""); }}
                                    style={{
                                        flex: 1,
                                        padding: "12px 0",
                                        border: "none",
                                        background: "none",
                                        fontWeight: activeVoucherTab === "SHIPPING" ? 700 : 500,
                                        color: activeVoucherTab === "SHIPPING" ? "#2563eb" : "#64748b",
                                        borderBottom: activeVoucherTab === "SHIPPING" ? "2px solid #2563eb" : "2px solid transparent",
                                        cursor: "pointer"
                                    }}
                                >
                                    🚚 Miễn Phí Vận Chuyển ({shippingVouchers.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setActiveVoucherTab("ORDER"); setVoucherError(""); }}
                                    style={{
                                        flex: 1,
                                        padding: "12px 0",
                                        border: "none",
                                        background: "none",
                                        fontWeight: activeVoucherTab === "ORDER" ? 700 : 500,
                                        color: activeVoucherTab === "ORDER" ? "#2563eb" : "#64748b",
                                        borderBottom: activeVoucherTab === "ORDER" ? "2px solid #2563eb" : "2px solid transparent",
                                        cursor: "pointer"
                                    }}
                                >
                                    🏷️ Giảm Tiền Sách ({orderVouchers.length})
                                </button>
                            </div>
                        </div>

                        {/* Ô NHẬP MÃ THỦ CÔNG */}
                        <div style={{ padding: "12px 20px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                            <div style={{ display: "flex", gap: 8 }}>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder={`Nhập mã ${activeVoucherTab === "SHIPPING" ? "Freeship" : "giảm tiền sách"}...`}
                                    value={manualCodeInput}
                                    onChange={(e) => setManualCodeInput(e.target.value.toUpperCase())}
                                    style={{ textTransform: "uppercase", fontSize: "0.85rem" }}
                                />
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={handleApplyManualCode}
                                    disabled={voucherLoading || !manualCodeInput.trim()}
                                    style={{ whiteSpace: "nowrap" }}
                                >
                                    {voucherLoading ? "..." : "Áp dụng"}
                                </button>
                            </div>
                            {voucherError && <div style={{ color: "#dc2626", fontSize: "0.8rem", marginTop: 4 }}>{voucherError}</div>}
                        </div>

                        {/* DANH SÁCH THEO TAB */}
                        <div style={{ maxHeight: 340, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
                            {(activeVoucherTab === "SHIPPING" ? shippingVouchers : orderVouchers).length === 0 ? (
                                <div style={{ textAlign: "center", color: "#94a3b8", padding: "24px 0" }}>
                                    Không có mã {activeVoucherTab === "SHIPPING" ? "vận chuyển" : "giảm giá sách"} nào khả dụng.
                                </div>
                            ) : (
                                (activeVoucherTab === "SHIPPING" ? shippingVouchers : orderVouchers).map((v) => {
                                    const isSelected = activeVoucherTab === "SHIPPING"
                                        ? selectedShippingVoucher?.code === v.code
                                        : selectedOrderVoucher?.code === v.code;

                                    const isEligible = !v.minOrderAmount || totalAmount >= v.minOrderAmount;

                                    return (
                                        <div
                                            key={v.id}
                                            style={{
                                                border: isSelected ? "2px solid #2563eb" : "1px solid #e2e8f0",
                                                borderRadius: 8,
                                                padding: 12,
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                background: isSelected ? "#eff6ff" : (isEligible ? "#fff" : "#f8fafc"),
                                                opacity: isEligible ? 1 : 0.6
                                            }}
                                        >
                                            <div style={{ flex: 1, paddingRight: 10 }}>
                                                <div style={{ fontWeight: 700, color: "#1e293b", fontSize: "0.95rem" }}>{v.code}</div>
                                                <div style={{ fontSize: "0.825rem", color: "#334155", marginTop: 2 }}>{v.title}</div>
                                                {v.minOrderAmount > 0 && (
                                                    <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: 2 }}>
                                                        Đơn tối thiểu: {formatCurrency(v.minOrderAmount)}
                                                    </div>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                className={`btn btn-sm ${isSelected ? "btn-primary" : "btn-outline"}`}
                                                onClick={() => handleSelectVoucher(v)}
                                                disabled={!isEligible || voucherLoading}
                                                style={{ fontSize: "0.8rem", whiteSpace: "nowrap" }}
                                            >
                                                {isSelected ? "Đang chọn" : (isEligible ? "Áp dụng" : "Chưa đủ ĐK")}
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        <div className="modal-footer" style={{ padding: "12px 20px", display: "flex", justifyContent: "flex-end", borderTop: "1px solid #e2e8f0" }}>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => setIsVoucherModalOpen(false)}>
                                Xong
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 1: CHỌN ĐỊA CHỈ ĐÃ LƯU */}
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

            {/* MODAL 2: THÊM ĐỊA CHỈ MỚI */}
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