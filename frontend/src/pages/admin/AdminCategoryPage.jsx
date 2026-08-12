import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api.js";

function AdminCategoryPage() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // State quản lý Modal Thêm / Sửa
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null); // null = Thêm mới, Object = Chỉnh sửa
    const [categoryName, setCategoryName] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // State quản lý Modal Xác nhận Xóa
    const [deleteTarget, setDeleteTarget] = useState(null);

    const { showToast } = useToast();

    // Fetch danh sách thể loại
    const getCategories = async () => {
        try {
            setLoading(true);
            const res = await apiRequest("/categories");
            const data = res?.result ?? res;
            setCategories(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Error fetching categories", err);
            showToast("Không thể tải danh sách thể loại", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getCategories();
    }, []);

    // Mở Modal Thêm Mới
    const handleOpenAddModal = () => {
        setEditingCategory(null);
        setCategoryName("");
        setErrorMessage("");
        setIsModalOpen(true);
    };

    // Mở Modal Sửa (khi ấn vào Tên)
    const handleOpenEditModal = (category) => {
        setEditingCategory(category);
        setCategoryName(category.name || "");
        setErrorMessage("");
        setIsModalOpen(true);
    };

    // Xử lý submit (Thêm mới hoặc Cập nhật)
    const handleSaveCategory = async (e) => {
        e.preventDefault();
        if (!categoryName.trim()) {
            setErrorMessage("Vui lòng nhập tên thể loại!");
            return;
        }

        try {
            setSubmitting(true);
            setErrorMessage("");

            if (editingCategory) {
                // Call API Sửa
                await apiRequest(`/categories/${editingCategory.id}`, {
                    method: "PUT",
                    body: JSON.stringify({ name: categoryName.trim() }),
                });
                showToast("Cập nhật thể loại thành công!");
            } else {
                // Call API Thêm
                await apiRequest("/categories", {
                    method: "POST",
                    body: JSON.stringify({ name: categoryName.trim() }),
                });
                showToast("Thêm thể loại mới thành công!");
            }

            setIsModalOpen(false);
            getCategories();
        } catch (err) {
            console.error("Error saving category", err);
            setErrorMessage(err.message || "Thao tác thất bại. Vui lòng thử lại!");
        } finally {
            setSubmitting(false);
        }
    };

    // Xử lý Xóa thể loại
    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            setSubmitting(true);
            await apiRequest(`/categories/${deleteTarget.id}`, {
                method: "DELETE",
            });
            showToast("Xóa thể loại thành công!");
            setDeleteTarget(null);
            getCategories();
        } catch (err) {
            console.error("Error deleting category", err);
            const friendlyMsg = err.message?.includes("foreign key") || err.message?.includes("Constraint")
                ? "Không thể xóa thể loại này do đang có Sách thuộc thể loại!"
                : (err.message || "Xóa thể loại thất bại!");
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
            {/* THANH TIÊU ĐỀ + NÚT THÊM THỂ LOẠI */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý thể loại</h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleOpenAddModal}
                >
                    Thêm thể loại
                </button>
            </div>

            {/* DANH SÁCH THỂ LOẠI (GIỮ NGUYÊN CLASS admin-category-tag) */}
            <div style={{ marginBottom: 24, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {categories.length === 0 ? (
                    <div className="empty-state">Chưa có thể loại nào.</div>
                ) : (
                    categories.map((category, index) => (
                        <span
                            key={category.id || category.name || index}
                            className="admin-category-tag"
                            style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "default" }}
                        >
                            {/* ẤN VÀO TÊN HIỆN MODEL SỬA */}
                            <span
                                onClick={() => handleOpenEditModal(category)}
                                style={{ cursor: "pointer" }}
                                title="Bấm để sửa tên"
                            >
                                {category.name}
                            </span>

                            {/* ẤN NÚT X HIỆN MODEL XÁC NHẬN XÓA */}
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteTarget(category);
                                }}
                                title="Xóa thể loại"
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

            {/* Modal Thêm / Sửa Thể loại */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editingCategory ? `Sửa thể loại #${editingCategory.id}` : "Thêm thể loại mới"}</h3>
                        </div>

                        <form onSubmit={handleSaveCategory}>
                            <div className="modal-body">
                                {errorMessage && <div className="error-message" style={{ marginBottom: 12 }}>{errorMessage}</div>}
                                <div className="form-group">
                                    <label className="form-label">Tên thể loại</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Nhập tên thể loại (ví dụ: Tiểu thuyết, Kinh tế...)"
                                        value={categoryName}
                                        onChange={(e) => setCategoryName(e.target.value)}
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
                                    {submitting ? "Đang lưu..." : editingCategory ? "Cập nhật" : "Lưu thể loại"}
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
                            <h3>Xác nhận xóa thể loại</h3>
                        </div>
                        <div className="modal-body" style={{ padding: "16px 0" }}>
                            <p style={{ margin: 0 }}>
                                Bạn có chắc chắn muốn xóa thể loại <strong>"{deleteTarget.name}"</strong>?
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

export default AdminCategoryPage;