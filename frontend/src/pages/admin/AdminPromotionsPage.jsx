import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api.js";
import { formatCurrency, formatDateTime } from "../../utils/format.js";

// 🟢 HÀM CHUYỂN CHUỖI TIẾNG VIỆT CÓ DẤU THÀNH KHÔNG DẤU
const removeVietnameseTones = (str) => {
    if (!str) return "";
    return str
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase();
};

function AdminPromotionsPage() {
    const [promotions, setPromotions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // BỘ LỌC & SẮP XẾP
    const [statusFilter, setStatusFilter] = useState("ALL"); // "ALL", "ACTIVE", "INACTIVE", "FLASH_SALE"
    const [sortOption, setSortOption] = useState("date_desc");

    // STATE MODAL THÊM / SỬA PROMOTION
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPromotion, setEditingPromotion] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // STATE MODAL GÁN KHUYẾN MÃI (APPLY PROMOTION)
    const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
    const [selectedPromoForApply, setSelectedPromoForApply] = useState(null);
    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [applyType, setApplyType] = useState("BOOKS"); // "BOOKS" hoặc "CATEGORY"
    const [selectedBookIds, setSelectedBookIds] = useState([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState("");
    const [bookSearchTerm, setBookSearchTerm] = useState(""); // Từ khóa tìm kiếm sách trong modal

    // 🟢 STATE CHO CUSTOM CONFIRM DELETE MODAL
    const [deleteTarget, setDeleteTarget] = useState(null); // Lưu Promotion object cần xóa

    // FORM STATE
    const [formData, setFormData] = useState({
        name: "",
        discountType: "PERCENT", // PERCENT hoặc FIXED_AMOUNT
        discountValue: "",
        startDate: "",
        endDate: "",
        active: true,
        isFlashSale: false
    });

    const { showToast } = useToast();

    // 1. TẢI DANH SÁCH PROMOTIONS
    const fetchPromotions = async () => {
        try {
            setLoading(true);
            const res = await apiRequest("/admin/promotions");
            const data = res?.result ?? res;
            setPromotions(Array.isArray(data) ? data : []);
            setError(null);
        } catch (err) {
            console.error("Error fetching promotions", err);
            setError(err.message || "Không thể tải danh sách khuyến mãi.");
        } finally {
            setLoading(false);
        }
    };

    // TẢI DANH SÁCH SÁCH VÀ THỂ LOẠI ĐỂ DÙNG TRONG MODAL ÁP DỤNG
    const fetchDropdownData = async () => {
        try {
            const [bookRes, catRes] = await Promise.all([
                apiRequest("/books?size=300"), // Lấy lượng sách lớn để gán linh hoạt
                apiRequest("/categories")
            ]);
            const rawBooks = bookRes?.content ?? (Array.isArray(bookRes) ? bookRes : (bookRes?.result ?? []));
            const rawCats = Array.isArray(catRes) ? catRes : (catRes?.result ?? []);
            setBooks(rawBooks);
            setCategories(rawCats);
        } catch (err) {
            console.error("Error fetching books/categories for promotion assignment", err);
        }
    };

    useEffect(() => {
        fetchPromotions();
        fetchDropdownData();
    }, []);

    // 2. MỞ MODAL THÊM MỚI
    const handleOpenCreateModal = () => {
        setEditingPromotion(null);
        setFormData({
            name: "",
            discountType: "PERCENT",
            discountValue: "",
            startDate: "",
            endDate: "",
            active: true,
            isFlashSale: false
        });
        setIsModalOpen(true);
    };

    // 3. MỞ MODAL CHỈNH SỬA
    const handleOpenEditModal = (promo) => {
        setEditingPromotion(promo);
        setFormData({
            name: promo.name || "",
            discountType: promo.discountType || "PERCENT",
            discountValue: promo.discountValue ?? "",
            startDate: promo.startDate ? promo.startDate.substring(0, 16) : "",
            endDate: promo.endDate ? promo.endDate.substring(0, 16) : "",
            active: promo.active ?? true,
            isFlashSale: promo.isFlashSale ?? false
        });
        setIsModalOpen(true);
    };

    // 4. MỞ MODAL ÁP DỤNG KHUYẾN MÃI
    const handleOpenApplyModal = (promo) => {
        setSelectedPromoForApply(promo);
        setApplyType("BOOKS");
        setSelectedBookIds([]);
        setSelectedCategoryId("");
        setBookSearchTerm(""); // Reset từ khóa tìm kiếm
        setIsApplyModalOpen(true);
    };

    // 5. LƯU THÔNG TIN KHUYẾN MÃI (CREATE / UPDATE)
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const payload = {
                ...formData,
                discountValue: Number(formData.discountValue)
            };

            if (editingPromotion) {
                await apiRequest(`/admin/promotions/${editingPromotion.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });
                showToast("Cập nhật khuyến mãi thành công!");
            } else {
                await apiRequest("/admin/promotions", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
                showToast("Tạo chương trình khuyến mãi thành công!");
            }

            setIsModalOpen(false);
            fetchPromotions();
        } catch (err) {
            console.error("Submit promotion error", err);
            showToast(err.message || "Lỗi khi lưu chương trình khuyến mãi", "error");
        } finally {
            setSubmitting(false);
        }
    };

    // 6. XỬ LÝ GÁN KHUYẾN MÃI CHO SÁCH / THỂ LOẠI
    const handleApplySubmit = async (e) => {
        e.preventDefault();
        if (!selectedPromoForApply) return;

        if (applyType === "BOOKS" && selectedBookIds.length === 0) {
            showToast("Vui lòng chọn ít nhất 1 cuốn sách!", "error");
            return;
        }
        if (applyType === "CATEGORY" && !selectedCategoryId) {
            showToast("Vui lòng chọn 1 thể loại sách!", "error");
            return;
        }

        try {
            setSubmitting(true);
            const payload = {
                applyType,
                bookIds: applyType === "BOOKS" ? selectedBookIds : [],
                categoryId: applyType === "CATEGORY" ? Number(selectedCategoryId) : null
            };

            await apiRequest(`/admin/promotions/${selectedPromoForApply.id}/apply`, {
                method: "POST",
                body: JSON.stringify(payload)
            });

            showToast("Đã áp dụng khuyến mãi cho các sản phẩm chọn thành công!");
            setIsApplyModalOpen(false);
        } catch (err) {
            console.error("Apply promotion error", err);
            showToast(err.message || "Lỗi khi áp dụng khuyến mãi", "error");
        } finally {
            setSubmitting(false);
        }
    };

    // 7. BẬT / TẮT TRẠNG THÁI ACTIVE
    const handleToggleStatus = async (id) => {
        try {
            await apiRequest(`/admin/promotions/${id}/status`, {
                method: "PATCH"
            });
            showToast("Đã thay đổi trạng thái khuyến mãi!");
            fetchPromotions();
        } catch (err) {
            console.error("Toggle status error", err);
            showToast(err.message || "Lỗi thay đổi trạng thái", "error");
        }
    };

    // 🟢 8. XỬ LÝ XÓA KHUYẾN MÃI QUA CUSTOM CONFIRM MODAL
    const handleRequestDelete = (promo) => {
        setDeleteTarget(promo);
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            setSubmitting(true);
            await apiRequest(`/admin/promotions/${deleteTarget.id}`, {
                method: "DELETE"
            });
            showToast("Xóa chương trình khuyến mãi thành công!");
            setDeleteTarget(null);
            fetchPromotions();
        } catch (err) {
            console.error("Delete promotion error", err);
            const friendlyMessage = err.message?.includes("foreign key") || err.message?.includes("Constraint")
                ? "Không thể xóa khuyến mãi này do đang có Sách áp dụng!"
                : (err.message || "Xóa chương trình khuyến mãi thất bại!");

            showToast(friendlyMessage, "error");
        } finally {
            setSubmitting(false);
        }
    };

    // 🟢 LỌC DANH SÁCH SÁCH THEO TỪ KHÓA TÌM KIẾM KHÔNG DẤU
    const filteredBooksInModal = books.filter((b) => {
        const titleNoTone = removeVietnameseTones(b.title);
        const searchNoTone = removeVietnameseTones(bookSearchTerm.trim());
        return titleNoTone.includes(searchNoTone);
    });

    // 🟢 HÀM TÍCH CHỌN TẤT CẢ CÁC SÁCH ĐANG ĐƯỢC LỌC
    const handleSelectAllFilteredBooks = (e) => {
        if (e.target.checked) {
            const filteredIds = filteredBooksInModal.map((b) => b.id);
            const newSelection = Array.from(new Set([...selectedBookIds, ...filteredIds]));
            setSelectedBookIds(newSelection);
        } else {
            const filteredIds = new Set(filteredBooksInModal.map((b) => b.id));
            setSelectedBookIds(selectedBookIds.filter((id) => !filteredIds.has(id)));
        }
    };

    // 9. LOGIC KẾT HỢP: LỌC TRẠNG THÁI -> SẮP XẾP KẾT QUẢ
    const getFilteredAndSortedPromotions = () => {
        let filtered = [...promotions];

        if (statusFilter === "ACTIVE") {
            filtered = filtered.filter((p) => p.active);
        } else if (statusFilter === "INACTIVE") {
            filtered = filtered.filter((p) => !p.active);
        } else if (statusFilter === "FLASH_SALE") {
            filtered = filtered.filter((p) => p.isFlashSale);
        }

        return filtered.sort((a, b) => {
            switch (sortOption) {
                case "date_desc":
                    return new Date(b.createdAt || b.startDate) - new Date(a.createdAt || a.startDate);
                case "date_asc":
                    return new Date(a.createdAt || a.startDate) - new Date(b.createdAt || b.startDate);
                case "discount_desc":
                    return (b.discountValue || 0) - (a.discountValue || 0);
                case "discount_asc":
                    return (a.discountValue || 0) - (b.discountValue || 0);
                default:
                    return 0;
            }
        });
    };

    if (loading) return <div className="loading-state">Đang tải danh sách khuyến mãi...</div>;

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    const processedPromotions = getFilteredAndSortedPromotions();
    const isAllFilteredSelected =
        filteredBooksInModal.length > 0 &&
        filteredBooksInModal.every((b) => selectedBookIds.includes(b.id));

    return (
        <>
            {/* THANH TIÊU ĐỀ & NÚT THÊM MỚI + BỘ LỌC */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 16 }}>
                <div>
                    <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý khuyến mãi</h2>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleOpenCreateModal}
                        style={{ padding: "8px 16px", fontSize: "0.875rem", fontWeight: 600 }}
                    >
                        + Tạo khuyến mãi
                    </button>

                    {/* LỌC TRẠNG THÁI */}
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <label style={{ fontSize: "0.875rem", opacity: 0.8, whiteSpace: "nowrap" }}>Trạng thái:</label>
                        <select
                            className="form-input"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                        >
                            <option value="ALL">-- Tất cả --</option>
                            <option value="ACTIVE">Đang hoạt động (Active)</option>
                            <option value="INACTIVE">Tắt (Inactive)</option>
                            <option value="FLASH_SALE">Flash Sale</option>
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

            {/* DANH SÁCH BẢNG PROMOTIONS */}
            {processedPromotions.length === 0 ? (
                <div className="empty-state">
                    {promotions.length === 0
                        ? "Chưa có chương trình khuyến mãi nào."
                        : "Không tìm thấy chương trình khuyến mãi nào phù hợp với bộ lọc."}
                </div>
            ) : (
                <table className="data-table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Tên chương trình</th>
                        <th>Mức giảm</th>
                        <th>Thời gian áp dụng</th>
                        <th>Trạng thái</th>
                        <th>Flash Sale</th>
                        <th style={{ textAlign: "right" }}>Thao tác</th>
                    </tr>
                    </thead>
                    <tbody>
                    {processedPromotions.map((promo) => (
                        <tr key={promo.id}>
                            <td>#{promo.id}</td>
                            <td style={{ fontWeight: 600 }}>{promo.name}</td>
                            <td style={{ color: "#c92127", fontWeight: 700 }}>
                                {promo.discountType === "PERCENT" || promo.discountType === "PERCENTAGE"
                                    ? `-${promo.discountValue}%`
                                    : `-${formatCurrency(promo.discountValue)}`}
                            </td>
                            <td style={{ fontSize: "0.825rem", color: "#6b7280" }}>
                                {formatDateTime(promo.startDate)}
                                <br />
                                → {formatDateTime(promo.endDate)}
                            </td>
                            <td>
                                <span
                                    className={`order-status ${
                                        promo.active ? "status--completed" : "status--cancelled"
                                    }`}
                                    style={{ cursor: "pointer" }}
                                    onClick={() => handleToggleStatus(promo.id)}
                                    title="Bấm để bật/tắt"
                                >
                                    {promo.active ? "Đang bật" : "Đã tắt"}
                                </span>
                            </td>
                            <td>
                                {promo.isFlashSale ? (
                                    <span style={{ color: "#eab308", fontWeight: 700 }}>⚡ Flash Sale</span>
                                ) : (
                                    <span style={{ opacity: 0.5 }}>Khởi tạo</span>
                                )}
                            </td>
                            <td style={{ textAlign: "right" }}>
                                <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                                    <button
                                        type="button"
                                        className="btn btn-outline btn-sm"
                                        style={{ borderColor: "#2563eb", color: "#2563eb" }}
                                        onClick={() => handleOpenApplyModal(promo)}
                                    >
                                        Áp dụng Sách
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline btn-sm"
                                        onClick={() => handleOpenEditModal(promo)}
                                    >
                                        Sửa
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-danger btn-sm"
                                        onClick={() => handleRequestDelete(promo)}
                                    >
                                        Xóa
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}

            {/* MODAL 1: THÊM / SỬA PROMOTION */}
            {isModalOpen && (
                <div className="modal-backdrop" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
                    <div className="card" style={{ width: "100%", maxWidth: 540, padding: 24, background: "#fff", borderRadius: 8 }}>
                        <h3 style={{ marginTop: 0, marginBottom: 18 }}>
                            {editingPromotion ? "Sửa chương trình khuyến mãi" : "Thêm chương trình khuyến mãi mới"}
                        </h3>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group" style={{ marginBottom: 14 }}>
                                <label className="form-label">Tên chương trình *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="VD: Flash Sale Cuối Tuần"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                                <div>
                                    <label className="form-label">Loại giảm giá *</label>
                                    <select
                                        className="form-input"
                                        value={formData.discountType}
                                        onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                                    >
                                        <option value="PERCENT">Giảm theo %</option>
                                        <option value="FIXED_AMOUNT">Giảm số tiền cố định</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="form-label">
                                        Giá trị giảm {formData.discountType === "PERCENT" ? "(%) *" : "(VNĐ) *"}
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        className="form-input"
                                        placeholder={formData.discountType === "PERCENT" ? "VD: 20" : "VD: 20000"}
                                        value={formData.discountValue}
                                        onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                                <div>
                                    <label className="form-label">Thời gian bắt đầu *</label>
                                    <input
                                        type="datetime-local"
                                        className="form-input"
                                        value={formData.startDate}
                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="form-label">Thời gian kết thúc *</label>
                                    <input
                                        type="datetime-local"
                                        className="form-input"
                                        value={formData.endDate}
                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div style={{ display: "flex", gap: 24, marginBottom: 20, marginTop: 10 }}>
                                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.active}
                                        onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                                    />
                                    <span>Kích hoạt (Active)</span>
                                </label>

                                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.isFlashSale}
                                        onChange={(e) => setFormData({ ...formData, isFlashSale: e.target.checked })}
                                    />
                                    <span style={{ color: "#eab308", fontWeight: 600 }}>⚡ Đợt Flash Sale</span>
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
                                    {submitting ? "Đang lưu..." : editingPromotion ? "Cập nhật" : "Tạo mới"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: GÁN KHUYẾN MÃI CHO SÁCH / THỂ LOẠI */}
            {isApplyModalOpen && selectedPromoForApply && (
                <div className="modal-backdrop" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
                    <div className="card" style={{ width: "100%", maxWidth: 620, padding: 24, background: "#fff", borderRadius: 8 }}>
                        <h3 style={{ marginTop: 0, marginBottom: 6 }}>
                            Áp dụng: <span style={{ color: "#2563eb" }}>{selectedPromoForApply.name}</span>
                        </h3>
                        <p style={{ fontSize: "0.85rem", color: "#6b7280", marginBottom: 18 }}>
                            Mức giảm: {selectedPromoForApply.discountType === "PERCENT" || selectedPromoForApply.discountType === "PERCENTAGE" ? `-${selectedPromoForApply.discountValue}%` : `-${formatCurrency(selectedPromoForApply.discountValue)}`}
                        </p>

                        <form onSubmit={handleApplySubmit}>
                            <div style={{ display: "flex", gap: 20, marginBottom: 16 }}>
                                <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontWeight: 600 }}>
                                    <input
                                        type="radio"
                                        name="applyType"
                                        value="BOOKS"
                                        checked={applyType === "BOOKS"}
                                        onChange={() => setApplyType("BOOKS")}
                                    />
                                    <span>Theo từng cuốn Sách</span>
                                </label>

                                <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontWeight: 600 }}>
                                    <input
                                        type="radio"
                                        name="applyType"
                                        value="CATEGORY"
                                        checked={applyType === "CATEGORY"}
                                        onChange={() => setApplyType("CATEGORY")}
                                    />
                                    <span>Theo Thể Loại (Cả danh mục)</span>
                                </label>
                            </div>

                            {/* CHỌN SÁCH CỤ THỂ (KÈM Ô TÌM KIẾM TIẾNG VIỆT KHÔNG DẤU) */}
                            {applyType === "BOOKS" && (
                                <div className="form-group" style={{ marginBottom: 16 }}>
                                    {/* Ô TÌM KIẾM KHÔNG DẤU */}
                                    <div style={{ marginBottom: 10 }}>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder="🔍 Tìm tên sách (ví dụ: gõ 'dac nhan tam', 'harry'...)"
                                            value={bookSearchTerm}
                                            onChange={(e) => setBookSearchTerm(e.target.value)}
                                            style={{ fontSize: "0.875rem", padding: "8px 12px" }}
                                        />
                                    </div>

                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                                        <label className="form-label" style={{ margin: 0 }}>
                                            Danh sách sách ({filteredBooksInModal.length}):
                                        </label>

                                        {/* Ô TÍCH CHỌN TẤT CẢ CÁC SÁCH ĐANG HIỂN THỊ */}
                                        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem", fontWeight: 600, color: "#2563eb", cursor: "pointer" }}>
                                            <input
                                                type="checkbox"
                                                checked={isAllFilteredSelected}
                                                onChange={handleSelectAllFilteredBooks}
                                            />
                                            <span>Chọn tất cả hiển thị</span>
                                        </label>
                                    </div>

                                    {/* DANH SÁCH SÁCH */}
                                    <select
                                        multiple
                                        className="form-input"
                                        style={{ height: 160, padding: 8 }}
                                        value={selectedBookIds}
                                        onChange={(e) => {
                                            const opts = Array.from(e.target.selectedOptions, option => Number(option.value));
                                            setSelectedBookIds(opts);
                                        }}
                                    >
                                        {filteredBooksInModal.length === 0 ? (
                                            <option disabled style={{ padding: 8, color: "#888" }}>
                                                Không tìm thấy cuốn sách nào khớp với từ khóa "{bookSearchTerm}"
                                            </option>
                                        ) : (
                                            filteredBooksInModal.map((b) => (
                                                <option key={b.id} value={b.id} style={{ padding: "4px 8px" }}>
                                                    #{b.id} - {b.title} ({formatCurrency(b.originalPrice)})
                                                </option>
                                            ))
                                        )}
                                    </select>

                                    <small style={{ color: "#6b7280", fontSize: "0.75rem", display: "block", marginTop: 6 }}>
                                        * Lời khuyên: Gõ không dấu để tìm nhanh $\rightarrow$ Giữ Ctrl click các cuốn muốn chọn hoặc tích "Chọn tất cả hiển thị".
                                        <br />
                                        <strong style={{ color: "#2563eb" }}>Tổng số sách đã chọn: {selectedBookIds.length} cuốn.</strong>
                                    </small>
                                </div>
                            )}

                            {/* CHỌN THỂ LOẠI */}
                            {applyType === "CATEGORY" && (
                                <div className="form-group" style={{ marginBottom: 16 }}>
                                    <label className="form-label">Chọn thể loại áp dụng:</label>
                                    <select
                                        className="form-input"
                                        value={selectedCategoryId}
                                        onChange={(e) => setSelectedCategoryId(e.target.value)}
                                        required
                                    >
                                        <option value="">-- Chọn thể loại --</option>
                                        {categories.map((c) => (
                                            <option key={c.id} value={String(c.id)}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                    <small style={{ color: "#6b7280", fontSize: "0.75rem", display: "block", marginTop: 4 }}>
                                        * Toàn bộ sách thuộc thể loại này sẽ tự động được gán đợt Sale!
                                    </small>
                                </div>
                            )}

                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }}>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={() => setIsApplyModalOpen(false)}
                                    disabled={submitting}
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={submitting}
                                >
                                    {submitting ? "Đang áp dụng..." : "Xác nhận áp dụng"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 🟢 MODAL 3: CUSTOM CONFIRM MODAL XÓA KHUYẾN MÃI */}
            {deleteTarget && (
                <div className="modal-backdrop" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100 }}>
                    <div className="card" style={{ width: "100%", maxWidth: 420, padding: 24, background: "#fff", borderRadius: 8, textAlign: "center" }}>
                        <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>⚠️</div>
                        <h3 style={{ marginTop: 0, marginBottom: 8, color: "#1e293b" }}>Xác nhận xóa khuyến mãi?</h3>
                        <p style={{ fontSize: "0.9rem", color: "#64748b", marginBottom: 24, lineHeight: 1.5 }}>
                            Bạn có chắc chắn muốn xóa chương trình <strong style={{ color: "#1e293b" }}>"{deleteTarget.name}"</strong> (#{deleteTarget.id})? Hành động này không thể hoàn tác.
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

export default AdminPromotionsPage;