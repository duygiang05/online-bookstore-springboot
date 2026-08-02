import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";
import { formatCurrency } from "../../utils/format.js";

const BACKEND_BASE_URL = "http://localhost:8080";

const INITIAL_FORM_DATA = {
    id: null,
    title: "",
    price: "",
    quantity: "",
    authorId: "",
    categoryId: "",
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
    // Mặc định: ID Thấp -> Cao (sortBy=id, direction=asc)
    const [sortOption, setSortOption] = useState("id_asc");

    const [categories, setCategories] = useState([]);
    const [authors, setAuthors] = useState([]);

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [formData, setFormData] = useState(INITIAL_FORM_DATA);

    const [selectedImageFile, setSelectedImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deletingBook, setDeletingBook] = useState(null);

    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");
    const [toast, setToast] = useState({ type: "", text: "" });

    // ==========================================
    // 2. FETCH DỮ LIỆU TỪ BACKEND (SERVER-SIDE SEARCH & FILTER)
    // ==========================================
    const getBooks = async () => {
        try {
            setLoading(true);

            // Bốc tách tham số sắp xếp
            let sortBy = "id";
            let sortDirection = "asc";

            switch (sortOption) {
                case "price_desc":
                    sortBy = "price";
                    sortDirection = "desc";
                    break;
                case "price_asc":
                    sortBy = "price";
                    sortDirection = "asc";
                    break;
                case "qty_desc":
                    sortBy = "quantity";
                    sortDirection = "desc";
                    break;
                case "qty_asc":
                    sortBy = "quantity";
                    sortDirection = "asc";
                    break;
                case "id_desc":
                    sortBy = "id";
                    sortDirection = "desc";
                    break;
                default: // id_asc
                    sortBy = "id";
                    sortDirection = "asc";
                    break;
            }

            // Xây dựng Query Parameters gửi lên Endpoint /books/search của Backend
            const params = new URLSearchParams();
            params.append("page", page);
            params.append("size", 10);
            params.append("sortBy", sortBy);
            params.append("sortDirection", sortDirection);

            if (activeKeyword.trim()) {
                params.append("keyword", activeKeyword.trim());
            }
            if (selectedAuthor) {
                params.append("authorId", selectedAuthor);
            }
            if (selectedCategory) {
                params.append("categoryId", selectedCategory);
            }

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
            const [catRes, authorRes] = await Promise.all([
                apiRequest("/categories"),
                apiRequest("/authors"),
            ]);

            const rawCat = Array.isArray(catRes) ? catRes : (catRes?.result ?? []);
            const rawAuthor = Array.isArray(authorRes) ? authorRes : (authorRes?.result ?? []);

            const normalizedAuthors = rawAuthor.map((item) => ({
                id: item.id,
                name: item.name || "Không tên",
            }));

            const normalizedCategories = rawCat.map((item) => ({
                id: item.id,
                name: item.name || "Không tên",
            }));

            setCategories(normalizedCategories);
            setAuthors(normalizedAuthors);
        } catch (err) {
            console.error("Error fetching categories or authors:", err);
        }
    };

    // Tự động gọi API khi thay đổi Trang, Từ khóa, Tác giả, Thể loại hoặc Sắp xếp
    useEffect(() => {
        getBooks();
    }, [page, activeKeyword, selectedAuthor, selectedCategory, sortOption]);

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

            if (authors.length === 0 || categories.length === 0) {
                await fetchDropdownData();
            }

            const res = await apiRequest(`/books/${book.id}`);
            const fullBook = res?.result ?? res;

            setFormData({
                id: fullBook.id,
                title: fullBook.title || "",
                price: fullBook.price ?? 0,
                quantity: fullBook.quantity ?? 0,
                authorId: fullBook.authorId != null ? String(fullBook.authorId) : "",
                categoryId: fullBook.categoryId != null ? String(fullBook.categoryId) : "",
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

        if (!formData.categoryId || !formData.authorId) {
            setFormError("Vui lòng chọn Tác giả và Thể loại!");
            return;
        }

        try {
            setSubmitting(true);
            setFormError("");

            const payload = {
                title: formData.title.trim(),
                price: Number(formData.price),
                quantity: Number(formData.quantity),
                authorId: Number(formData.authorId),
                categoryId: Number(formData.categoryId),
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

    const handleConfirmDelete = async () => {
        if (!deletingBook) return;
        try {
            setSubmitting(true);
            await apiRequest(`/books/${deletingBook.id}`, { method: "DELETE" });
            showToast("success", `Đã xóa cuốn sách "${deletingBook.title}"!`);
            setIsDeleteModalOpen(false);
            setDeletingBook(null);
            getBooks();
        } catch (err) {
            console.error("Error deleting book:", err);
            showToast("error", err.message || "Xóa sách thất bại!");
        } finally {
            setSubmitting(false);
        }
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

            {/* THANH BỘ LỌC TỰ ĐỘNG TRIGGER API SERVER */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
                {/* Ô TÌM KIẾM */}
                <form
                    onSubmit={(e) => { e.preventDefault(); setPage(0); setActiveKeyword(searchKeyword); }}
                    style={{ display: "flex", gap: 8, flex: 1, minWidth: 240 }}
                >
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Tìm kiếm theo tên sách..."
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

                {/* 1. DROPDOWN TÁC GIẢ */}
                <select
                    className="form-input"
                    value={selectedAuthor}
                    onChange={(e) => { setSelectedAuthor(e.target.value); setPage(0); }}
                    style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                >
                    <option value="">-- Tất cả tác giả --</option>
                    {authors.map((a) => (
                        <option key={a.id} value={String(a.id)}>
                            {a.name}
                        </option>
                    ))}
                </select>

                {/* 2. DROPDOWN THỂ LOẠI */}
                <select
                    className="form-input"
                    value={selectedCategory}
                    onChange={(e) => { setSelectedCategory(e.target.value); setPage(0); }}
                    style={{ width: "auto", fontSize: "0.875rem", padding: "6px 12px", cursor: "pointer" }}
                >
                    <option value="">-- Tất cả thể loại --</option>
                    {categories.map((c) => (
                        <option key={c.id} value={String(c.id)}>
                            {c.name}
                        </option>
                    ))}
                </select>

                {/* 3. DROPDOWN SẮP XẾP */}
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

            {/* Notification Toast */}
            {toast.text && <div className={`toast toast--${toast.type}`} style={{ marginBottom: 16 }}>{toast.text}</div>}

            {/* Danh sách sách từ Server */}
            {bookList.length === 0 ? (
                <div className="empty-state">
                    Không tìm thấy cuốn sách nào phù hợp với bộ lọc.
                </div>
            ) : (
                <>
                    <table className="data-table">
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Tên sách</th>
                            <th>Tác giả</th>
                            <th>Thể loại</th>
                            <th>Giá</th>
                            <th>Tồn kho</th>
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
                                <td>{formatCurrency(book.price)}</td>
                                <td>{book.quantity}</td>
                                <td style={{ textAlign: "right" }}>
                                    <div style={{ display: "inline-flex", gap: 8 }}>
                                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleOpenEditModal(book)}>Sửa</button>
                                        <button type="button" className="btn btn-danger btn-sm" onClick={() => { setDeletingBook(book); setIsDeleteModalOpen(true); }}>Xóa</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    {/* Phân trang */}
                    <div className="pagination">
                        <button type="button" className="btn btn-outline btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Trang trước</button>
                        <span>{(books.number || 0) + 1} / {books.totalPages || 1}</span>
                        <button type="button" className="btn btn-outline btn-sm" disabled={page >= (books.totalPages || 1) - 1} onClick={() => setPage(page + 1)}>Trang sau</button>
                    </div>
                </>
            )}

            {/* FORM MODAL (THÊM / SỬA) */}
            {isFormModalOpen && (
                <div className="modal-overlay" onClick={() => setIsFormModalOpen(false)}>
                    <div
                        className="modal-box"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: "90%",
                            maxWidth: "780px",
                            maxHeight: "85vh",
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
                                    maxHeight: "calc(85vh - 130px)",
                                }}
                            >
                                {formError && <div className="error-message" style={{ marginBottom: 16 }}>{formError}</div>}

                                <div className="form-group" style={{ marginBottom: 16 }}>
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

                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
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
                                                <option key={a.id} value={String(a.id)}>
                                                    {a.name}
                                                </option>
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
                                                <option key={c.id} value={String(c.id)}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                                    <div className="form-group">
                                        <label className="form-label">Giá bán (VNĐ) *</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            min="0"
                                            placeholder="0"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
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
                                            value={formData.quantity}
                                            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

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

                                <div className="form-group">
                                    <label className="form-label">Mô tả chi tiết sách</label>
                                    <textarea
                                        className="form-input"
                                        rows="4"
                                        placeholder="Nhập nội dung tóm tắt hoặc giới thiệu cuốn sách..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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

            {/* MODAL XÁC NHẬN XÓA */}
            {isDeleteModalOpen && deletingBook && (
                <div className="modal-overlay" onClick={() => setIsDeleteModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Xác nhận xóa sách</h3>
                        </div>
                        <div className="modal-body">
                            <p>Bạn có chắc chắn muốn xóa cuốn sách <strong>"{deletingBook.title}"</strong> (ID: #{deletingBook.id}) không?</p>
                        </div>
                        <div className="modal-footer" style={{ marginTop: 20 }}>
                            <button type="button" className="btn btn-outline" onClick={() => setIsDeleteModalOpen(false)} disabled={submitting}>Hủy</button>
                            <button type="button" className="btn btn-danger" onClick={handleConfirmDelete} disabled={submitting}>{submitting ? "Đang xóa..." : "Xác nhận Xóa"}</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default AdminBooksPage;