import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api.js";
import { formatCurrency, formatDateTime } from "../../utils/format.js";

function AdminVouchersPage() {
    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // BỘ LỌC & SẮP XẾP
    const [statusFilter, setStatusFilter] = useState("ALL"); // "ALL", "ACTIVE", "INACTIVE", "SHIPPING", "ORDER"
    const [sortOption, setSortOption] = useState("date_desc");

    // STATE MODAL THÊM / SỬA VOUCHER
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingVoucher, setEditingVoucher] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // STATE CHO CUSTOM CONFIRM DELETE MODAL
    const [deleteTarget, setDeleteTarget] = useState(null);

    // FORM STATE
    const [formData, setFormData] = useState({
        code: "",
        title: "",
        description: "",
        category: "ORDER_DISCOUNT", // "ORDER_DISCOUNT" hoặc "SHIPPING_DISCOUNT"
        discountType: "FIXED_AMOUNT", // "FIXED_AMOUNT" hoặc "PERCENT"
        discountValue: "",
        maxDiscountAmount: "",
        minOrderAmount: "",
        usageLimit: 100,
        limitPerUser: 1,
        startDate: "",
        endDate: "",
        isActive: true
    });

    const { showToast } = useToast();

    // 1. TẢI DANH SÁCH VOUCHER (Dùng endpoint /vouchers/admin đã cấu hình)
    const fetchVouchers = async () => {
        try {
            setLoading(true);
            const res = await apiRequest("/vouchers/admin");
            const data = res?.result ?? res?.data ?? res;
            setVouchers(Array.isArray(data) ? data : []);
            setError(null);
        } catch (err) {
            console.error("Error fetching vouchers", err);
            setError(err.message || "Không thể tải danh sách mã giảm giá.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVouchers();
    }, []);

    // 2. MỞ MODAL THÊM MỚI
    const handleOpenCreateModal = () => {
        setEditingVoucher(null);
        setFormData({
            code: "",
            title: "",
            description: "",
            category: "ORDER_DISCOUNT",
            discountType: "FIXED_AMOUNT",
            discountValue: "",
            maxDiscountAmount: "",
            minOrderAmount: "",
            usageLimit: 100,
            limitPerUser: 1,
            startDate: "",
            endDate: "",
            isActive: true
        });
        setIsModalOpen(true);
    };

    // 3. MỞ MODAL CHỈNH SỬA
    const handleOpenEditModal = (v) => {
        setEditingVoucher(v);
        setFormData({
            code: v.code || "",
            title: v.title || "",
            description: v.description || "",
            category: v.category || v.voucherCategory || "ORDER_DISCOUNT",
            discountType: v.discountType || "FIXED_AMOUNT",
            discountValue: v.discountValue ?? "",
            maxDiscountAmount: v.maxDiscountAmount ?? "",
            minOrderAmount: v.minOrderAmount ?? "",
            usageLimit: v.usageLimit ?? 100,
            limitPerUser: v.limitPerUser ?? 1,
            startDate: v.startDate ? v.startDate.substring(0, 16) : "",
            endDate: v.endDate ? v.endDate.substring(0, 16) : "",
            isActive: v.isActive ?? true
        });
        setIsModalOpen(true);
    };

    // 4. LƯU THÔNG TIN VOUCHER (CREATE / UPDATE)
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const payload = {
                ...formData,
                code: formData.code.trim().toUpperCase(),
                discountValue: Number(formData.discountValue),
                maxDiscountAmount: formData.maxDiscountAmount ? Number(formData.maxDiscountAmount) : null,
                minOrderAmount: formData.minOrderAmount ? Number(formData.minOrderAmount) : null,
                usageLimit: formData.usageLimit ? Number(formData.usageLimit) : null,
                limitPerUser: formData.limitPerUser ? Number(formData.limitPerUser) : null,
                startDate: formData.startDate ? `${formData.startDate}:00` : null,
                endDate: formData.endDate ? `${formData.endDate}:00` : null
            };

            if (editingVoucher) {
                await apiRequest(`/vouchers/${editingVoucher.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });
                showToast("Cập nhật mã giảm giá thành công!");
            } else {
                await apiRequest("/vouchers", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
                showToast("Tạo mã giảm giá thành công!");
            }

            setIsModalOpen(false);
            fetchVouchers();
        } catch (err) {
            console.error("Submit voucher error", err);
            showToast(err.message || "Lỗi khi lưu mã giảm giá", "error");
        } finally {
            setSubmitting(false);
        }
    };

    // 5. BẬT / TẮT TRẠNG THÁI ACTIVE
    const handleToggleStatus = async (id) => {
        try {
            await apiRequest(`/vouchers/${id}/toggle`, {
                method: "PATCH"
            });
            showToast("Đã thay đổi trạng thái mã giảm giá!");
            fetchVouchers();
        } catch (err) {
            console.error("Toggle status error", err);
            showToast(err.message || "Lỗi thay đổi trạng thái", "error");
        }
    };

    // 6. XỬ LÝ XÓA VOUCHER QUA CUSTOM CONFIRM MODAL
    const handleRequestDelete = (v) => {
        setDeleteTarget(v);
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            setSubmitting(true);
            await apiRequest(`/vouchers/${deleteTarget.id}`, {
                method: "DELETE"
            });
            showToast("Xóa mã giảm giá thành công!");
            setDeleteTarget(null);
            fetchVouchers();
        } catch (err) {
            console.error("Delete voucher error", err);
            showToast(err.message || "Không thể xóa mã giảm giá này!", "error");
        } finally {
            setSubmitting(false);
        }
    };

    // 7. LOGIC LỌC VÀ SẮP XẾP
    const getFilteredAndSortedVouchers = () => {
        let filtered = [...vouchers];

        if (statusFilter === "ACTIVE") {
            filtered = filtered.filter((v) => v.isActive);
        } else if (statusFilter === "INACTIVE") {
            filtered = filtered.filter((v) => !v.isActive);
        } else if (statusFilter === "SHIPPING") {
            filtered = filtered.filter((v) => (v.category || v.voucherCategory) === "SHIPPING_DISCOUNT");
        } else if (statusFilter === "ORDER") {
            filtered = filtered.filter((v) => (v.category || v.voucherCategory) === "ORDER_DISCOUNT");
        }

        return filtered.sort((a, b) => {
            switch (sortOption) {
                case "date_desc":
                    return new Date(b.id || b.startDate) - new Date(a.id || a.startDate);
                case "date_asc":
                    return new Date(a.id || a.startDate) - new Date(b.id || b.startDate);
                case "discount_desc":
                    return (b.discountValue || 0) - (a.discountValue || 0);
                case "discount_asc":
                    return (a.discountValue || 0) - (b.discountValue || 0);
                default:
                    return 0;
            }
        });
    };

    if (loading) return <div className="loading-state">Đang tải danh sách mã giảm giá...</div>;

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    const processedVouchers = getFilteredAndSortedVouchers();

    return (
        <>
            {/* THANH TIÊU ĐỀ & NÚT THÊM MỚI + BỘ LỌC */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 16 }}>
                <div>
                    <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý mã giảm giá (Vouchers)</h2>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleOpenCreateModal}
                        style={{ padding: "8px 16px", fontSize: "0.875rem", fontWeight: 600 }}
                    >
                        + Tạo Voucher Mới
                    </button>

                    {/* LỌC TRẠNG THÁI & PHÂN LOẠI */}
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <label style={{ fontSize: "0.875rem", opacity: 0.8, whiteSpace: "nowrap" }}>Bộ lọc:</label>
                        <select
                            className="form-input"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                        >
                            <option value="ALL">-- Tất cả --</option>
                            <option value="ACTIVE">Đang bật (Active)</option>
                            <option value="INACTIVE">Đang tắt (Inactive)</option>
                            <option value="SHIPPING">🚚 Freeship</option>
                            <option value="ORDER">🏷️ Giảm tiền sách</option>
                        </select>
                    </div>

                    {/* SẮP XẾP */}
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <label style={{ fontSize: "0.875rem", opacity: 0.8, whiteSpace: "nowrap" }}>Sắp xếp:</label>
                        <select
                            className="form-input"
                            value={sortOption}
                            onChange={(e) => setSortOption(e.target.value)}
                            style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                        >
                            <option value="date_desc">Mới nhất → Cũ nhất</option>
                            <option value="date_asc">Cũ nhất → Mới nhất</option>
                            <option value="discount_desc">Mức giảm: Cao → Thấp</option>
                            <option value="discount_asc">Mức giảm: Thấp → Cao</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* DANH SÁCH BẢNG VOUCHERS */}
            {processedVouchers.length === 0 ? (
                <div className="empty-state">
                    {vouchers.length === 0
                        ? "Chưa có mã giảm giá nào."
                        : "Không tìm thấy mã giảm giá nào phù hợp với bộ lọc."}
                </div>
            ) : (
                <table className="data-table">
                    <thead>
                    <tr>
                        <th>Mã Code</th>
                        <th>Tiêu đề & Phân loại</th>
                        <th>Mức giảm</th>
                        <th>Đơn tối thiểu</th>
                        <th>Lượt dùng toàn sàn</th>
                        <th>Trạng thái</th>
                        <th style={{ textAlign: "right" }}>Thao tác</th>
                    </tr>
                    </thead>
                    <tbody>
                    {processedVouchers.map((v) => {
                        const isShip = (v.category || v.voucherCategory) === "SHIPPING_DISCOUNT";
                        const isPercent = v.discountType === "PERCENT";
                        const percentUsed = v.usageLimit ? Math.min(100, Math.round(((v.usedCount || 0) / v.usageLimit) * 100)) : 0;

                        return (
                            <tr key={v.id}>
                                <td style={{ fontWeight: 700, color: "#1e293b", fontFamily: "monospace" }}>{v.code}</td>
                                <td>
                                    <div style={{ fontWeight: 600 }}>{v.title}</div>
                                    <span style={{
                                        fontSize: "0.72rem",
                                        padding: "1px 6px",
                                        borderRadius: 4,
                                        background: isShip ? "#dbeafe" : "#fef3c7",
                                        color: isShip ? "#1e40af" : "#92400e",
                                        display: "inline-block",
                                        marginTop: 3
                                    }}>
                                        {isShip ? "🚚 Freeship" : "🏷️ Giảm tiền sách"}
                                    </span>
                                </td>
                                <td style={{ color: "#c92127", fontWeight: 700 }}>
                                    {isPercent ? `-${v.discountValue}%` : `-${formatCurrency(v.discountValue)}`}
                                    {v.maxDiscountAmount && <div style={{ fontSize: "0.75rem", color: "#6b7280", fontWeight: 400 }}>Tối đa {formatCurrency(v.maxDiscountAmount)}</div>}
                                </td>
                                <td>{v.minOrderAmount ? formatCurrency(v.minOrderAmount) : "0 đ"}</td>
                                <td style={{ minWidth: 130 }}>
                                    <div style={{ fontSize: "0.75rem", color: "#6b7280", marginBottom: 3 }}>
                                        {v.usedCount || 0} / {v.usageLimit || "∞"} ({percentUsed}%)
                                    </div>
                                    <div style={{ width: "100%", height: 6, background: "#e2e8f0", borderRadius: 3, overflow: "hidden" }}>
                                        <div style={{ width: `${percentUsed}%`, height: "100%", background: percentUsed > 85 ? "#ef4444" : "#2563eb" }} />
                                    </div>
                                </td>
                                <td>
                                    <span
                                        className={`order-status ${
                                            v.isActive ? "status--completed" : "status--cancelled"
                                        }`}
                                        style={{ cursor: "pointer" }}
                                        onClick={() => handleToggleStatus(v.id)}
                                        title="Bấm để bật/tắt"
                                    >
                                        {v.isActive ? "Đang bật" : "Đã tắt"}
                                    </span>
                                </td>
                                <td style={{ textAlign: "right" }}>
                                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                                        <button
                                            type="button"
                                            className="btn btn-outline btn-sm"
                                            onClick={() => handleOpenEditModal(v)}
                                        >
                                            Sửa
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-danger btn-sm"
                                            onClick={() => handleRequestDelete(v)}
                                        >
                                            Xóa
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            )}

            {/* MODAL 1: THÊM / SỬA VOUCHER */}
            {isModalOpen && (
                <div className="modal-backdrop" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
                    <div className="card" style={{ width: "100%", maxWidth: 580, padding: 24, background: "#fff", borderRadius: 8, maxHeight: "90vh", overflowY: "auto" }}>
                        <h3 style={{ marginTop: 0, marginBottom: 18 }}>
                            {editingVoucher ? "Chỉnh sửa mã giảm giá" : "Tạo mã giảm giá mới"}
                        </h3>

                        <form onSubmit={handleSubmit}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                                <div>
                                    <label className="form-label">Mã Code *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="VD: BOOK20K"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                        style={{ textTransform: "uppercase" }}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Tiêu đề chương trình *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="VD: Giảm 20k đơn từ 150k"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                                <div>
                                    <label className="form-label">Phân loại voucher *</label>
                                    <select
                                        className="form-input"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        <option value="ORDER_DISCOUNT">🏷️ Giảm tiền sách</option>
                                        <option value="SHIPPING_DISCOUNT">🚚 Miễn phí vận chuyển</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="form-label">Hình thức giảm giá *</label>
                                    <select
                                        className="form-input"
                                        value={formData.discountType}
                                        onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                                    >
                                        <option value="FIXED_AMOUNT">Số tiền cố định (VNĐ)</option>
                                        <option value="PERCENT">Phần trăm (%)</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 14 }}>
                                <div>
                                    <label className="form-label">Giá trị giảm *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        className="form-input"
                                        placeholder={formData.discountType === "PERCENT" ? "VD: 10" : "VD: 20000"}
                                        value={formData.discountValue}
                                        onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Giảm tối đa</label>
                                    <input
                                        type="number"
                                        min="0"
                                        className="form-input"
                                        placeholder="Bỏ trống nếu không có"
                                        value={formData.maxDiscountAmount}
                                        onChange={(e) => setFormData({ ...formData, maxDiscountAmount: e.target.value })}
                                        disabled={formData.discountType !== "PERCENT"}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Đơn tối thiểu</label>
                                    <input
                                        type="number"
                                        min="0"
                                        className="form-input"
                                        placeholder="0 đ"
                                        value={formData.minOrderAmount}
                                        onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                                <div>
                                    <label className="form-label">Lượt dùng toàn sàn</label>
                                    <input
                                        type="number"
                                        min="1"
                                        className="form-input"
                                        value={formData.usageLimit}
                                        onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Lượt dùng / Người dùng</label>
                                    <input
                                        type="number"
                                        min="1"
                                        className="form-input"
                                        value={formData.limitPerUser}
                                        onChange={(e) => setFormData({ ...formData, limitPerUser: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                                <div>
                                    <label className="form-label">Thời gian bắt đầu</label>
                                    <input
                                        type="datetime-local"
                                        className="form-input"
                                        value={formData.startDate}
                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Thời gian kết thúc</label>
                                    <input
                                        type="datetime-local"
                                        className="form-input"
                                        value={formData.endDate}
                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: 20 }}>
                                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontWeight: 600 }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.isActive}
                                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                    />
                                    <span>Kích hoạt ngay (Active)</span>
                                </label>
                            </div>

                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={() => setIsModalOpen(false)}
                                    disabled={submitting}
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={submitting}
                                >
                                    {submitting ? "Đang lưu..." : editingVoucher ? "Cập nhật" : "Tạo mới"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: CUSTOM CONFIRM MODAL XÓA VOUCHER */}
            {deleteTarget && (
                <div className="modal-backdrop" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100 }}>
                    <div className="card" style={{ width: "100%", maxWidth: 420, padding: 24, background: "#fff", borderRadius: 8, textAlign: "center" }}>
                        <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>⚠️</div>
                        <h3 style={{ marginTop: 0, marginBottom: 8, color: "#1e293b" }}>Xác nhận xóa mã giảm giá?</h3>
                        <p style={{ fontSize: "0.9rem", color: "#64748b", marginBottom: 24, lineHeight: 1.5 }}>
                            Bạn có chắc chắn muốn xóa mã <strong style={{ color: "#1e293b" }}>"{deleteTarget.code}"</strong> ({deleteTarget.title})? Hành động này không thể hoàn tác.
                        </p>

                        <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => setDeleteTarget(null)}
                                disabled={submitting}
                                style={{ minWidth: 100 }}
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                className="btn btn-danger"
                                onClick={handleConfirmDelete}
                                disabled={submitting}
                                style={{ minWidth: 100 }}
                            >
                                {submitting ? "Đang xóa..." : "Xóa ngay"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default AdminVouchersPage;