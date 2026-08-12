import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";
import { formatCurrency } from "../../utils/format.js";

const BACKEND_BASE_URL = "http://localhost:8080";

const INITIAL_FORM_DATA = {
    id: null,
    title: "",
    isbn: "",
    originalPrice: "",
    currentPrice: "",       // Tĩnh (Tự nhảy số tức thì)
    discountPercent: "",   // Tĩnh (Tự nhảy số tức thì)
    promotionId: "",       // ID Khuyến mãi chọn
    promotionName: "",
    stock: "",
    sold: 0,
    publishYear: "",
    pageCount: "",
    translator: "-",       // Mặc định Tiếng Việt -> dấu "-"
    language: "VIETNAMESE",
    coverType: "PAPERBACK",
    weight: "",
    dimensionWidth: "",    // Chiều rộng (cm)
    dimensionLength: "",   // Chiều dài (cm)
    bestSeller: false,
    status: "ACTIVE",
    authorId: "",
    categoryId: "",
    publisherId: "",
    imageUrl: "",
    description: "",
};

function AdminBooksPage() {
    // ==========================================
    // 1. STATES DỮ LIỆU & TRẠNG THÁI
    // ==========================================
    const [books, setBooks] = useState({});
    const [page, setPage] = useState(0);
    const [searchKeyword, setSearchKeyword] = useState("");
    const [activeKeyword, setActiveKeyword] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filter & Sort States
    const [selectedAuthor, setSelectedAuthor] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedPublisher, setSelectedPublisher] = useState("");
    const [selectedPromotion, setSelectedPromotion] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("");
    const [sortOption, setSortOption] = useState("id_asc");

    const [categories, setCategories] = useState([]);
    const [authors, setAuthors] = useState([]);
    const [publishers, setPublishers] = useState([]);
    const [promotions, setPromotions] = useState([]);

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [formData, setFormData] = useState(INITIAL_FORM_DATA);

    const [selectedImageFile, setSelectedImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");
    const [toast, setToast] = useState({ type: "", text: "" });

    // ==========================================
    // 2. FETCH DỮ LIỆU TỪ BACKEND
    // ==========================================
    const getBooks = async () => {
        try {
            setLoading(true);

            let sortBy = "id";
            let sortDirection = "asc";

            switch (sortOption) {
                case "price_desc":
                    sortBy = "originalPrice";
                    sortDirection = "desc";
                    break;
                case "price_asc":
                    sortBy = "originalPrice";
                    sortDirection = "asc";
                    break;
                case "qty_desc":
                    sortBy = "stock";
                    sortDirection = "desc";
                    break;
                case "qty_asc":
                    sortBy = "stock";
                    sortDirection = "asc";
                    break;
                case "id_desc":
                    sortBy = "id";
                    sortDirection = "desc";
                    break;
                default:
                    sortBy = "id";
                    sortDirection = "asc";
                    break;
            }

            const params = new URLSearchParams();
            params.append("page", page);
            params.append("size", 10);
            params.append("sortBy", sortBy);
            params.append("sortDirection", sortDirection);

            if (activeKeyword.trim()) params.append("keyword", activeKeyword.trim());
            if (selectedAuthor) params.append("authorId", selectedAuthor);
            if (selectedCategory) params.append("categoryId", selectedCategory);
            if (selectedPublisher) params.append("publisherId", selectedPublisher);
            if (selectedPromotion) params.append("promotionId", selectedPromotion);
            if (selectedStatus) params.append("status", selectedStatus);

            const res = await apiRequest(`/books/search?${params.toString()}`);
            setBooks(res?.result ?? res ?? {});
            setError(null);
        } catch (err) {
            console.error("Error fetching books:", err);
            setError(err.message || "Không thể tải danh sách sách.");
        } finally {
            setLoading(false);
        }
    };

    const fetchDropdownData = async () => {
        try {
            const [catRes, authorRes, publisherRes, promoRes] = await Promise.all([
                apiRequest("/categories"),
                apiRequest("/authors"),
                apiRequest("/publishers"),
                apiRequest("/admin/promotions")
            ]);

            const rawCat = Array.isArray(catRes) ? catRes : (catRes?.result ?? []);
            const rawAuthor = Array.isArray(authorRes) ? authorRes : (authorRes?.result ?? []);
            const rawPublisher = Array.isArray(publisherRes) ? publisherRes : (publisherRes?.result ?? []);
            const rawPromo = Array.isArray(promoRes) ? promoRes : (promoRes?.result ?? []);

            setCategories(rawCat.map((item) => ({ id: item.id, name: item.name || "Không tên" })));
            setAuthors(rawAuthor.map((item) => ({ id: item.id, name: item.name || "Không tên" })));
            setPublishers(rawPublisher.map((item) => ({ id: item.id, name: item.name || "Không tên" })));
            setPromotions(rawPromo);
        } catch (err) {
            console.error("Error fetching dropdown data:", err);
        }
    };

    useEffect(() => {
        getBooks();
    }, [page, activeKeyword, selectedAuthor, selectedCategory, selectedPublisher, selectedPromotion, selectedStatus, sortOption]);

    useEffect(() => {
        fetchDropdownData();
    }, []);

    // ==========================================
    // 3. HÀM HỖ TRỢ & XỬ LÝ FORM
    // ==========================================
    const showToast = (type, text) => {
        setToast({ type, text });
        setTimeout(() => setToast({ type: "", text: "" }), 3000);
    };

    const getFullImageUrl = (path) => {
        if (!path) return "";
        if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("blob:")) {
            return path;
        }
        return `${BACKEND_BASE_URL}/${path.replace(/^\//, "")}`;
    };

    const resetForm = () => {
        setFormData(INITIAL_FORM_DATA);
        setSelectedImageFile(null);
        setImagePreview("");
        setFormError("");
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setSelectedImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const uploadBookImage = async (bookId, file) => {
        const formDataPayload = new FormData();
        formDataPayload.append("image", file);

        return await apiRequest(`/books/${bookId}/image`, {
            method: "POST",
            body: formDataPayload,
        });
    };

    // 🟢 HÀM TỰ ĐỘNG TÍNH GIÁ BÁN HIỆN TẠI VÀ % GIẢM GIÁ TỨC THÌ
    const handlePromotionChange = (promoId) => {
        const selectedPromo = promotions.find((p) => String(p.id) === String(promoId));
        const origPrice = Number(formData.originalPrice) || 0;

        if (!selectedPromo || origPrice <= 0) {
            setFormData((prev) => ({
                ...prev,
                promotionId: promoId,
                currentPrice: origPrice,
                discountPercent: 0,
                promotionName: "Chưa áp dụng"
            }));
            return;
        }

        let calculatedCurrentPrice = origPrice;
        let calculatedPercent = 0;

        const isPercentType = selectedPromo.discountType === "PERCENT" || selectedPromo.discountType === "PERCENTAGE";

        if (isPercentType) {
            calculatedPercent = Number(selectedPromo.discountValue) || 0;
            calculatedCurrentPrice = origPrice - (origPrice * calculatedPercent / 100);
        } else if (selectedPromo.discountType === "FIXED_AMOUNT") {
            const fixedValue = Number(selectedPromo.discountValue) || 0;
            calculatedCurrentPrice = Math.max(0, origPrice - fixedValue);
            calculatedPercent = origPrice > 0 ? Math.round((fixedValue / origPrice) * 100) : 0;
        }

        setFormData((prev) => ({
            ...prev,
            promotionId: promoId,
            currentPrice: Math.round(calculatedCurrentPrice),
            discountPercent: calculatedPercent,
            promotionName: selectedPromo.name
        }));
    };

    const handleLanguageChange = (newLanguage) => {
        setFormData((prev) => {
            if (newLanguage === "VIETNAMESE") {
                return {
                    ...prev,
                    language: newLanguage,
                    translator: "-",
                };
            } else {
                return {
                    ...prev,
                    language: newLanguage,
                    translator: prev.translator === "-" ? "" : prev.translator,
                };
            }
        });
    };

    const handleOpenAddModal = () => {
        setIsEditMode(false);
        resetForm();
        setIsFormModalOpen(true);
    };

    const handleOpenEditModal = async (book) => {
        setIsEditMode(true);
        setFormError("");

        try {
            setSubmitting(true);
            setIsFormModalOpen(true);

            if (authors.length === 0 || categories.length === 0 || publishers.length === 0 || promotions.length === 0) {
                await fetchDropdownData();
            }

            const res = await apiRequest(`/books/${book.id}`);
            const fullBook = res?.result ?? res;

            let width = "";
            let length = "";
            if (fullBook.dimension) {
                const matches = fullBook.dimension.match(/([\d.]+)\s*x\s*([\d.]+)/i);
                if (matches) {
                    width = matches[1];
                    length = matches[2];
                }
            }

            const currentLang = fullBook.language || "VIETNAMESE";
            const currentTranslator = currentLang === "VIETNAMESE" ? "-" : (fullBook.translator || "");

            setFormData({
                id: fullBook.id,
                title: fullBook.title || "",
                isbn: fullBook.isbn || "",
                originalPrice: fullBook.originalPrice ?? 0,
                currentPrice: fullBook.currentPrice ?? fullBook.originalPrice ?? 0,
                discountPercent: fullBook.discountPercent ?? 0,
                promotionId: fullBook.promotionId != null ? String(fullBook.promotionId) : "",
                promotionName: fullBook.promotionName || "Chưa áp dụng",
                stock: fullBook.stock ?? 0,
                sold: fullBook.sold ?? 0,
                publishYear: fullBook.publishYear || "",
                pageCount: fullBook.pageCount || "",
                translator: currentTranslator,
                language: currentLang,
                coverType: fullBook.coverType || "PAPERBACK",
                weight: fullBook.weight || "",
                dimensionWidth: width,
                dimensionLength: length,
                bestSeller: fullBook.bestSeller ?? false,
                status: fullBook.status || "ACTIVE",
                authorId: fullBook.authorId != null ? String(fullBook.authorId) : "",
                categoryId: fullBook.categoryId != null ? String(fullBook.categoryId) : "",
                publisherId: fullBook.publisherId != null ? String(fullBook.publisherId) : "",
                imageUrl: fullBook.imageUrl || "",
                description: fullBook.description || "",
            });

            setSelectedImageFile(null);
            setImagePreview(getFullImageUrl(fullBook.imageUrl));
        } catch (err) {
            console.error("Error fetching book detail:", err);
            setFormError("Không thể tải thông tin chi tiết của sách.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!formData.categoryId || !formData.authorId || !formData.publisherId) {
            setFormError("Vui lòng chọn đầy đủ Tác giả, Thể loại và Nhà xuất bản!");
            return;
        }

        try {
            setSubmitting(true);
            setFormError("");

            let formattedDimension = null;
            if (formData.dimensionWidth && formData.dimensionLength) {
                formattedDimension = `${formData.dimensionWidth} x ${formData.dimensionLength} cm`;
            }

            const finalTranslator = formData.language === "VIETNAMESE" ? "-" : formData.translator.trim();

            const payload = {
                title: formData.title.trim(),
                isbn: formData.isbn ? formData.isbn.trim() : "",
                originalPrice: Number(formData.originalPrice),
                stock: Number(formData.stock),
                publishYear: Number(formData.publishYear),
                pageCount: Number(formData.pageCount),
                translator: finalTranslator,
                language: formData.language || "VIETNAMESE",
                coverType: formData.coverType || "PAPERBACK",
                weight: Number(formData.weight),
                dimension: formattedDimension,
                bestSeller: Boolean(formData.bestSeller),
                status: formData.status || "ACTIVE",
                authorId: Number(formData.authorId),
                categoryId: Number(formData.categoryId),
                publisherId: Number(formData.publisherId),
                promotionId: formData.promotionId ? Number(formData.promotionId) : null,
                description: formData.description ? formData.description.trim() : "",
            };

            let savedBookId = formData.id;

            if (isEditMode) {
                const res = await apiRequest(`/books/${formData.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
                const updated = res?.result ?? res;
                savedBookId = updated.id;
            } else {
                const res = await apiRequest("/books", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
                const created = res?.result ?? res;
                savedBookId = created.id;
            }

            if (selectedImageFile && savedBookId) {
                await uploadBookImage(savedBookId, selectedImageFile);
            }

            showToast("success", isEditMode ? "Đã cập nhật sách thành công!" : "Thêm sách mới thành công!");
            setIsFormModalOpen(false);
            getBooks();
        } catch (err) {
            console.error("Error saving book:", err);
            setFormError(err.message || "Lưu thông tin sách thất bại!");
        } finally {
            setSubmitting(false);
        }
    };

    const renderStatusTag = (status) => {
        const statusMap = {
            ACTIVE: { label: "Đang bán", className: "status--active" },
            OUT_OF_STOCK: { label: "Hết hàng", className: "status--out-of-stock" },
            HIDDEN: { label: "Đã ẩn", className: "status--hidden" }
        };

        const currentStatus = statusMap[status] || { label: status || "—", className: "status--hidden" };

        return (
            <span className={`book-status ${currentStatus.className}`}>
                {currentStatus.label}
            </span>
        );
    };

    if (loading && !books.content) return <div className="loading-state">Đang tải danh sách sách...</div>;

    if (error) return <div className="error-message">{error}</div>;

    const bookList = books.content || [];

    return (
        <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý sách</h2>
                <button type="button" className="btn btn-primary" onClick={handleOpenAddModal}>
                    Thêm sách mới
                </button>
            </div>

            {/* THANH BỘ LỌC */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
                <form
                    onSubmit={(e) => { e.preventDefault(); setPage(0); setActiveKeyword(searchKeyword); }}
                    style={{ display: "flex", gap: 8, flex: 1, minWidth: 220 }}
                >
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Tìm kiếm theo tên hoặc tác giả..."
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        style={{ flex: 1 }}
                    />
                    <button type="submit" className="btn btn-outline">Tìm</button>
                    {activeKeyword && (
                        <button type="button" className="btn btn-ghost" onClick={() => { setSearchKeyword(""); setActiveKeyword(""); setPage(0); }}>
                            Xóa
                        </button>
                    )}
                </form>

                <select
                    className="form-input"
                    value={selectedAuthor}
                    onChange={(e) => { setSelectedAuthor(e.target.value); setPage(0); }}
                    style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                >
                    <option value="">-- Tất cả tác giả --</option>
                    {authors.map((a) => (
                        <option key={a.id} value={String(a.id)}>{a.name}</option>
                    ))}
                </select>

                <select
                    className="form-input"
                    value={selectedCategory}
                    onChange={(e) => { setSelectedCategory(e.target.value); setPage(0); }}
                    style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                >
                    <option value="">-- Tất cả thể loại --</option>
                    {categories.map((c) => (
                        <option key={c.id} value={String(c.id)}>{c.name}</option>
                    ))}
                </select>

                <select
                    className="form-input"
                    value={selectedPublisher}
                    onChange={(e) => { setSelectedPublisher(e.target.value); setPage(0); }}
                    style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                >
                    <option value="">-- Tất cả NXB --</option>
                    {publishers.map((p) => (
                        <option key={p.id} value={String(p.id)}>{p.name}</option>
                    ))}
                </select>

                <select
                    className="form-input"
                    value={selectedPromotion}
                    onChange={(e) => { setSelectedPromotion(e.target.value); setPage(0); }}
                    style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                >
                    <option value="">-- Tất cả Khuyến mãi --</option>
                    {promotions.map((p) => (
                        <option key={p.id} value={String(p.id)}>{p.name}</option>
                    ))}
                </select>

                <select
                    className="form-input"
                    value={selectedStatus}
                    onChange={(e) => { setSelectedStatus(e.target.value); setPage(0); }}
                    style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                >
                    <option value="">-- Tất cả trạng thái --</option>
                    <option value="ACTIVE">Đang bán</option>
                    <option value="OUT_OF_STOCK">Hết hàng</option>
                    <option value="HIDDEN">Đã ẩn</option>
                </select>

                <select
                    className="form-input"
                    value={sortOption}
                    onChange={(e) => { setSortOption(e.target.value); setPage(0); }}
                    style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                >
                    <option value="id_asc">ID: Thấp → Cao (Mặc định)</option>
                    <option value="id_desc">ID: Cao → Thấp</option>
                    <option value="price_desc">Giá: Cao → Thấp</option>
                    <option value="price_asc">Giá: Thấp → Cao</option>
                    <option value="qty_desc">Tồn kho: Cao → Thấp</option>
                    <option value="qty_asc">Tồn kho: Thấp → Cao</option>
                </select>
            </div>

            {toast.text && <div className={`toast toast--${toast.type}`} style={{ marginBottom: 16 }}>{toast.text}</div>}

            {/* DANH SÁCH BẢNG SÁCH */}
            {bookList.length === 0 ? (
                <div className="empty-state">
                    Không tìm thấy cuốn sách nào phù hợp với bộ lọc.
                </div>
            ) : (
                <table className="data-table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Tên sách</th>
                        <th>Tác giả</th>
                        <th>Thể loại</th>
                        <th>Nhà xuất bản</th>
                        <th>Giá gốc</th>
                        <th>Tồn kho</th>
                        <th>Trạng thái</th>
                        <th style={{ textAlign: "right" }}>Thao tác</th>
                    </tr>
                    </thead>
                    <tbody>
                    {bookList.map((book) => (
                        <tr key={book.id}>
                            <td>#{book.id}</td>
                            <td className="book-card-title">{book.title}</td>
                            <td>{book.authorName || "—"}</td>
                            <td>{book.categoryName || "—"}</td>
                            <td>{book.publisherName || "—"}</td>
                            <td>{formatCurrency(book.originalPrice)}</td>
                            <td>{book.stock}</td>
                            <td>{renderStatusTag(book.status)}</td>
                            <td style={{ textAlign: "right" }}>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => handleOpenEditModal(book)}>
                                    Sửa
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}

            {/* PHÂN TRANG */}
            <div className="pagination" style={{ marginTop: 20 }}>
                <button type="button" className="btn btn-outline btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Trang trước</button>
                <span>{(books.number || 0) + 1} / {books.totalPages || 1}</span>
                <button type="button" className="btn btn-outline btn-sm" disabled={page >= (books.totalPages || 1) - 1} onClick={() => setPage(page + 1)}>Trang sau</button>
            </div>

            {/* FORM MODAL */}
            {isFormModalOpen && (
                <div className="modal-overlay" onClick={() => setIsFormModalOpen(false)}>
                    <div
                        className="modal-box"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: "92%",
                            maxWidth: "860px",
                            maxHeight: "88vh",
                            display: "flex",
                            flexDirection: "column",
                            padding: 0,
                            overflow: "hidden"
                        }}
                    >
                        <div className="modal-header" style={{ padding: "16px 24px", borderBottom: "1px solid var(--color-border)" }}>
                            <h3 style={{ margin: 0 }}>{isEditMode ? `Chỉnh sửa sách #${formData.id}` : "Thêm sách mới"}</h3>
                        </div>

                        <form onSubmit={handleFormSubmit} style={{ display: "flex", flexDirection: "column", overflow: "hidden", flex: 1 }}>
                            <div
                                className="modal-body"
                                style={{
                                    padding: "20px 24px",
                                    overflowY: "auto",
                                    maxHeight: "calc(88vh - 130px)",
                                }}
                            >
                                {formError && <div className="error-message" style={{ marginBottom: 16 }}>{formError}</div>}

                                {/* HÀNG 1: TÊN SÁCH & ISBN */}
                                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 16 }}>
                                    <div className="form-group">
                                        <label className="form-label">Tên sách *</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder="Nhập tên sách..."
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            required
                                            autoFocus
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Mã ISBN *</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder="Mã ISBN (ví dụ: 978...)"
                                            value={formData.isbn}
                                            onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* HÀNG 2: TÁC GIẢ, THỂ LOẠI, NXB */}
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
                                    <div className="form-group">
                                        <label className="form-label">Tác giả *</label>
                                        <select
                                            className="form-input"
                                            value={formData.authorId}
                                            onChange={(e) => setFormData({ ...formData, authorId: e.target.value })}
                                            required
                                        >
                                            <option value="">-- Chọn tác giả --</option>
                                            {authors.map((a) => (
                                                <option key={a.id} value={String(a.id)}>{a.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Thể loại *</label>
                                        <select
                                            className="form-input"
                                            value={formData.categoryId}
                                            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                            required
                                        >
                                            <option value="">-- Chọn thể loại --</option>
                                            {categories.map((c) => (
                                                <option key={c.id} value={String(c.id)}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Nhà xuất bản *</label>
                                        <select
                                            className="form-input"
                                            value={formData.publisherId}
                                            onChange={(e) => setFormData({ ...formData, publisherId: e.target.value })}
                                            required
                                        >
                                            <option value="">-- Chọn NXB --</option>
                                            {publishers.map((p) => (
                                                <option key={p.id} value={String(p.id)}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* HÀNG 3: GIÁ GỐC, TỒN KHO, TRẠNG THÁI */}
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
                                    <div className="form-group">
                                        <label className="form-label">Giá gốc (VNĐ) *</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            min="0"
                                            placeholder="0"
                                            value={formData.originalPrice}
                                            onChange={(e) => {
                                                const newOrig = e.target.value;
                                                setFormData((prev) => {
                                                    const updated = { ...prev, originalPrice: newOrig };
                                                    if (prev.promotionId) {
                                                        const p = promotions.find((promo) => String(promo.id) === String(prev.promotionId));
                                                        if (p) {
                                                            const origNum = Number(newOrig) || 0;
                                                            const isPercent = p.discountType === "PERCENT" || p.discountType === "PERCENTAGE";
                                                            if (isPercent) {
                                                                updated.discountPercent = Number(p.discountValue) || 0;
                                                                updated.currentPrice = Math.round(origNum - (origNum * updated.discountPercent / 100));
                                                            } else if (p.discountType === "FIXED_AMOUNT") {
                                                                const fixedVal = Number(p.discountValue) || 0;
                                                                updated.currentPrice = Math.max(0, origNum - fixedVal);
                                                                updated.discountPercent = origNum > 0 ? Math.round((fixedVal / origNum) * 100) : 0;
                                                            }
                                                        }
                                                    } else {
                                                        updated.currentPrice = newOrig;
                                                    }
                                                    return updated;
                                                });
                                            }}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Số lượng tồn kho *</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            min="0"
                                            placeholder="0"
                                            value={formData.stock}
                                            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Trạng thái *</label>
                                        <select
                                            className="form-input"
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                            required
                                        >
                                            <option value="ACTIVE">Đang bán</option>
                                            <option value="OUT_OF_STOCK">Hết hàng</option>
                                            <option value="HIDDEN">Ẩn sản phẩm</option>
                                        </select>
                                    </div>
                                </div>

                                {/* HÀNG KHUYẾN MÃI (NHẢY SỐ TỨC THÌ) */}
                                <div style={{ background: "#f8fafc", padding: "12px 14px", borderRadius: 6, border: "1px dashed #cbd5e1", marginBottom: 16 }}>
                                    <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#64748b", marginBottom: 8, textTransform: "uppercase" }}>
                                        Thông tin giá bán & khuyến mãi
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.5fr", gap: 16 }}>
                                        <div className="form-group">
                                            <label className="form-label" style={{ fontSize: "0.75rem", color: "#64748b" }}>Giá bán thực tế (VNĐ)</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={formatCurrency(formData.currentPrice || 0)}
                                                disabled
                                                style={{ background: "#f1f5f9", cursor: "not-allowed", fontWeight: "bold", color: "#c92127" }}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label" style={{ fontSize: "0.75rem", color: "#64748b" }}>Giảm giá (%)</label>
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={formData.discountPercent}
                                                disabled
                                                style={{ background: "#f1f5f9", cursor: "not-allowed" }}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label" style={{ fontSize: "0.75rem", color: "#1e293b", fontWeight: 600 }}>
                                                Chương trình khuyến mãi áp dụng
                                            </label>
                                            <select
                                                className="form-input"
                                                value={formData.promotionId}
                                                onChange={(e) => handlePromotionChange(e.target.value)}
                                                style={{ background: "#fff", borderColor: "#cbd5e1", cursor: "pointer" }}
                                            >
                                                <option value="">-- Không áp dụng KM --</option>
                                                {promotions.map((p) => {
                                                    const isPercent = p.discountType === "PERCENT" || p.discountType === "PERCENTAGE";
                                                    return (
                                                        <option key={p.id} value={String(p.id)}>
                                                            {p.name} ({isPercent ? `-${p.discountValue}%` : `-${formatCurrency(p.discountValue)}`})
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* HÀNG THÔNG TIN XUẤT BẢN & NGÔN NGỮ */}
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
                                    <div className="form-group">
                                        <label className="form-label">Năm xuất bản *</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            placeholder="Năm (ví dụ: 2024)"
                                            value={formData.publishYear}
                                            onChange={(e) => setFormData({ ...formData, publishYear: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Số trang *</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            placeholder="Số trang..."
                                            value={formData.pageCount}
                                            onChange={(e) => setFormData({ ...formData, pageCount: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Ngôn ngữ *</label>
                                        <select
                                            className="form-input"
                                            value={formData.language}
                                            onChange={(e) => handleLanguageChange(e.target.value)}
                                            required
                                        >
                                            <option value="VIETNAMESE">Tiếng Việt</option>
                                            <option value="ENGLISH">Tiếng Anh</option>
                                            <option value="JAPANESE">Tiếng Nhật</option>
                                            <option value="CHINESE">Tiếng Trung</option>
                                            <option value="KOREAN">Tiếng Hàn</option>
                                            <option value="OTHER">Khác</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">
                                            Người dịch {formData.language === "VIETNAMESE" ? "" : "*"}
                                        </label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder={formData.language === "VIETNAMESE" ? "-" : "Tên dịch giả..."}
                                            value={formData.translator}
                                            onChange={(e) => setFormData({ ...formData, translator: e.target.value })}
                                            disabled={formData.language === "VIETNAMESE"}
                                            required={formData.language !== "VIETNAMESE"}
                                            style={{
                                                background: formData.language === "VIETNAMESE" ? "#f1f5f9" : "#fff",
                                                cursor: formData.language === "VIETNAMESE" ? "not-allowed" : "text",
                                                opacity: formData.language === "VIETNAMESE" ? 0.65 : 1,
                                                fontWeight: formData.language === "VIETNAMESE" ? "bold" : "normal",
                                                textAlign: formData.language === "VIETNAMESE" ? "center" : "left"
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* HÀNG THÔNG TIN KÍCH THƯỚC, KHỐI LƯỢNG & BÌA */}
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.5fr 1fr", gap: 16, marginBottom: 16, alignItems: "center" }}>
                                    <div className="form-group">
                                        <label className="form-label">Loại bìa *</label>
                                        <select
                                            className="form-input"
                                            value={formData.coverType}
                                            onChange={(e) => setFormData({ ...formData, coverType: e.target.value })}
                                            required
                                        >
                                            <option value="PAPERBACK">Bìa mềm</option>
                                            <option value="HARDCOVER">Bìa cứng</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Trọng lượng (g) *</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            placeholder="VD: 350"
                                            value={formData.weight}
                                            onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Kích thước (Rộng × Dài) cm *</label>
                                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                            <input
                                                type="number"
                                                step="0.1"
                                                className="form-input"
                                                placeholder="Rộng"
                                                value={formData.dimensionWidth}
                                                onChange={(e) => setFormData({ ...formData, dimensionWidth: e.target.value })}
                                                required
                                                style={{ flex: 1 }}
                                            />
                                            <span style={{ color: "#888", fontWeight: "bold" }}>×</span>
                                            <input
                                                type="number"
                                                step="0.1"
                                                className="form-input"
                                                placeholder="Dài"
                                                value={formData.dimensionLength}
                                                onChange={(e) => setFormData({ ...formData, dimensionLength: e.target.value })}
                                                required
                                                style={{ flex: 1 }}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group" style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 20 }}>
                                        <input
                                            type="checkbox"
                                            id="bestSellerCheck"
                                            checked={formData.bestSeller}
                                            onChange={(e) => setFormData({ ...formData, bestSeller: e.target.checked })}
                                            style={{ width: 16, height: 16, cursor: "pointer" }}
                                        />
                                        <label htmlFor="bestSellerCheck" style={{ fontSize: "0.85rem", fontWeight: 600, cursor: "pointer" }}>
                                            Bán Chạy (Best Seller)
                                        </label>
                                    </div>
                                </div>

                                {/* HÀNG BÌA SÁCH */}
                                <div className="form-group" style={{ marginBottom: 16 }}>
                                    <label className="form-label">Hình ảnh bìa sách</label>
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 100px", gap: 16, alignItems: "start" }}>
                                        <div>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                style={{ fontSize: 13, marginBottom: 8, width: "100%" }}
                                            />
                                            <input
                                                type="text"
                                                className="form-input"
                                                style={{ background: "#f5f5f5", cursor: "not-allowed", fontSize: 12 }}
                                                placeholder="Đường dẫn URL ảnh sau khi lưu..."
                                                value={formData.imageUrl}
                                                readOnly
                                            />
                                        </div>

                                        <div style={{ textAlign: "center" }}>
                                            {imagePreview ? (
                                                <img
                                                    src={imagePreview}
                                                    alt="Bìa sách"
                                                    onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/80x110?text=No+Cover"; }}
                                                    style={{ width: 80, height: 110, objectFit: "cover", borderRadius: 4, border: "1px solid var(--color-border)" }}
                                                />
                                            ) : (
                                                <div style={{ width: 80, height: 110, background: "#f0f0f0", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#888", border: "1px dashed #ccc" }}>
                                                    Chưa có ảnh
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* MÔ TẢ CHI TIẾT */}
                                <div className="form-group">
                                    <label className="form-label">Mô tả chi tiết sách *</label>
                                    <textarea
                                        className="form-input"
                                        rows="4"
                                        placeholder="Nhập nội dung tóm tắt hoặc giới thiệu cuốn sách..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        required
                                        style={{ resize: "vertical", minHeight: 90 }}
                                    />
                                </div>
                            </div>

                            <div className="modal-footer" style={{ padding: "16px 24px", borderTop: "1px solid var(--color-border)", display: "flex", justifyContent: "flex-end", gap: 12, background: "#fff" }}>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={() => setIsFormModalOpen(false)}
                                    disabled={submitting}
                                >
                                    Hủy
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? "Đang lưu..." : isEditMode ? "Cập nhật" : "Tạo sách mới"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

export default AdminBooksPage;