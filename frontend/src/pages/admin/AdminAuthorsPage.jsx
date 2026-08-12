import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api.js";

function AdminAuthorsPage() {
    const [authors, setAuthors] = useState([]);
    const [loading, setLoading] = useState(true);

    // State quản lý Modal Thêm / Sửa
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAuthor, setEditingAuthor] = useState(null); // null = Thêm mới, Object = Chỉnh sửa
    const [authorName, setAuthorName] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // State quản lý Modal Xác nhận Xóa
    const [deleteTarget, setDeleteTarget] = useState(null);

    const { showToast } = useToast();

    // Fetch danh sách tác giả
    const getAuthors = async () => {
        try {
            setLoading(true);
            const data = await apiRequest("/authors");
            const rawData = Array.isArray(data) ? data : (data?.result ?? []);
            setAuthors(rawData);
        } catch (err) {
            console.error("Error fetching authors", err);
            showToast("Không thể tải danh sách tác giả", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getAuthors();
    }, []);

    // Mở Modal Thêm Mới
    const handleOpenAddModal = () => {
        setEditingAuthor(null);
        setAuthorName("");
        setErrorMessage("");
        setIsModalOpen(true);
    };

    // Mở Modal Sửa (khi ấn vào Tên)
    const handleOpenEditModal = (author) => {
        setEditingAuthor(author);
        setAuthorName(author.name || "");
        setErrorMessage("");
        setIsModalOpen(true);
    };

    // Xử lý submit (Thêm mới hoặc Cập nhật)
    const handleSaveAuthor = async (e) => {
        e.preventDefault();
        if (!authorName.trim()) {
            setErrorMessage("Vui lòng nhập tên tác giả!");
            return;
        }

        try {
            setSubmitting(true);
            setErrorMessage("");

            if (editingAuthor) {
                // Call API Sửa
                await apiRequest(`/authors/${editingAuthor.id}`, {
                    method: "PUT",
                    body: JSON.stringify({ name: authorName.trim() }),
                });
                showToast("Cập nhật tác giả thành công!");
            } else {
                // Call API Thêm
                await apiRequest("/authors", {
                    method: "POST",
                    body: JSON.stringify({ name: authorName.trim() }),
                });
                showToast("Thêm tác giả mới thành công!");
            }

            setIsModalOpen(false);
            getAuthors();
        } catch (err) {
            console.error("Error saving author", err);
            setErrorMessage(err.message || "Thao tác thất bại. Vui lòng thử lại!");
        } finally {
            setSubmitting(false);
        }
    };

    // Xử lý Xóa tác giả
    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            setSubmitting(true);
            await apiRequest(`/authors/${deleteTarget.id}`, {
                method: "DELETE",
            });
            showToast("Xóa tác giả thành công!");
            setDeleteTarget(null);
            getAuthors();
        } catch (err) {
            console.error("Error deleting author", err);
            const friendlyMsg = err.message?.includes("foreign key") || err.message?.includes("Constraint")
                ? "Không thể xóa tác giả này do đang có Sách thuộc tác giả!"
                : (err.message || "Xóa tác giả thất bại!");
            showToast(friendlyMsg, "error");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="loading-state">Đang tải dữ liệu...</div>;
    }

    return (
        <>
            {/* THANH TIÊU ĐỀ + NÚT THÊM TÁC GIẢ */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý tác giả</h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleOpenAddModal}
                >
                    Thêm tác giả
                </button>
            </div>

            {/* DANH SÁCH TÁC GIẢ (GIỮ NGUYÊN CLASS admin-category-tag) */}
            <div style={{ marginBottom: 24, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {authors.length === 0 ? (
                    <div className="empty-state">Chưa có tác giả nào.</div>
                ) : (
                    authors.map((author, index) => (
                        <span
                            key={author.id || author.name || index}
                            className="admin-category-tag"
                            style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "default" }}
                        >
                            {/* ẤN VÀO TÊN HIỆN MODEL SỬA */}
                            <span
                                onClick={() => handleOpenEditModal(author)}
                                style={{ cursor: "pointer" }}
                                title="Bấm để sửa tên tác giả"
                            >
                                {author.name}
                            </span>

                            {/* ẤN NÚT X HIỆN MODEL XÁC NHẬN XÓA */}
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteTarget(author);
                                }}
                                title="Xóa tác giả"
                                style={{
                                    border: "none",
                                    background: "transparent",
                                    color: "inherit",
                                    opacity: 0.6,
                                    cursor: "pointer",
                                    padding: "0 2px",
                                    fontSize: "14px",
                                    lineHeight: 1,
                                    fontWeight: "bold"
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                                onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.6")}
                            >
                                ×
                            </button>
                        </span>
                    ))
                )}
            </div>

            {/* Modal Thêm / Sửa Tác giả */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editingAuthor ? `Sửa tác giả #${editingAuthor.id}` : "Thêm tác giả mới"}</h3>
                        </div>

                        <form onSubmit={handleSaveAuthor}>
                            <div className="modal-body">
                                {errorMessage && <div className="error-message" style={{ marginBottom: 12 }}>{errorMessage}</div>}
                                <div className="form-group">
                                    <label className="form-label">Tên tác giả</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Nhập tên tác giả (ví dụ: Nguyễn Nhật Ánh, J.K. Rowling...)"
                                        value={authorName}
                                        onChange={(e) => setAuthorName(e.target.value)}
                                        autoFocus
                                        required
                                    />
                                </div>
                            </div>

                            <div className="modal-footer" style={{ marginTop: 20 }}>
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
                                    {submitting ? "Đang lưu..." : editingAuthor ? "Cập nhật" : "Lưu tác giả"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Xác nhận Xóa */}
            {deleteTarget && (
                <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 400, textAlign: "center" }}>
                        <div className="modal-header" style={{ justifyContent: "center" }}>
                            <h3>Xác nhận xóa tác giả</h3>
                        </div>
                        <div className="modal-body" style={{ padding: "16px 0" }}>
                            <p style={{ margin: 0 }}>
                                Bạn có chắc chắn muốn xóa tác giả <strong>"{deleteTarget.name}"</strong>?
                            </p>
                        </div>
                        <div className="modal-footer" style={{ justifyContent: "center", gap: 12 }}>
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => setDeleteTarget(null)}
                                disabled={submitting}
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                className="btn btn-danger"
                                onClick={handleConfirmDelete}
                                disabled={submitting}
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

export default AdminAuthorsPage;