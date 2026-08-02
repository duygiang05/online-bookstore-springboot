import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";

function AdminCategoryPage() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // State quản lý Modal và Form
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [categoryName, setCategoryName] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Fetch danh sách thể loại
    const getCategories = async () => {
        try {
            setLoading(true);
            const data = await apiRequest("/categories");
            setCategories(data);
        } catch (err) {
            console.error("Error fetching categories", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getCategories();
    }, []);

    // Xử lý submit thêm thể loại mới
    const handleAddCategory = async (e) => {
        e.preventDefault();
        if (!categoryName.trim()) {
            setErrorMessage("Vui lòng nhập tên thể loại!");
            return;
        }

        try {
            setSubmitting(true);
            setErrorMessage("");

            // Call API thêm thể loại mới
            const newCategory = await apiRequest("/categories", {
                method: "POST",
                body: JSON.stringify({ name: categoryName.trim() }),
            });

            // Cập nhật danh sách thể loại trên UI
            setCategories((prev) => [...prev, newCategory || { name: categoryName.trim() }]);

            // Reset form và đóng modal
            setCategoryName("");
            setIsModalOpen(false);
        } catch (err) {
            console.error("Error adding category", err);
            setErrorMessage(err.message || "Thêm thể loại thất bại. Vui lòng thử lại!");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="loading-state">Đang tải dữ liệu...</div>;
    }

    return (
        <>
            {/* THANH TIÊU ĐỀ + NÚT THÊM THỂ LOẠI LÊN TRÊN (ĐỒNG BỘ VỚI TRANG BOOKS) */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý thể loại</h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                        setErrorMessage("");
                        setCategoryName("");
                        setIsModalOpen(true);
                    }}
                >
                    Thêm thể loại
                </button>
            </div>

            {/* DANH SÁCH THỂ LOẠI */}
            <div style={{ marginBottom: 24 }}>
                {categories.length === 0 ? (
                    <div className="empty-state">Chưa có thể loại nào.</div>
                ) : (
                    categories.map((category, index) => (
                        <span key={category.id || category.name || index} className="admin-category-tag">
                            {category.name}
                        </span>
                    ))
                )}
            </div>

            {/* Modal Thêm thể loại */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Thêm thể loại mới</h3>
                        </div>

                        <form onSubmit={handleAddCategory}>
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
                                    {submitting ? "Đang lưu..." : "Lưu thể loại"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

export default AdminCategoryPage;