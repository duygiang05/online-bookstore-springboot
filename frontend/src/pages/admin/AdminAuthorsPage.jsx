import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";

function AdminAuthorsPage() {
    const [authors, setAuthors] = useState([]);
    const [loading, setLoading] = useState(true);

    // State quản lý Modal & Form thêm tác giả
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [authorName, setAuthorName] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Fetch danh sách tác giả
    const getAuthors = async () => {
        try {
            setLoading(true);
            const data = await apiRequest("/authors");
            const rawData = Array.isArray(data) ? data : (data?.result ?? []);
            setAuthors(rawData);
        } catch (err) {
            console.error("Error fetching authors", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getAuthors();
    }, []);

    // Xử lý thêm tác giả
    const handleAddAuthor = async (e) => {
        e.preventDefault();

        if (!authorName.trim()) {
            setErrorMessage("Vui lòng nhập tên tác giả!");
            return;
        }

        try {
            setSubmitting(true);
            setErrorMessage("");

            // Call API thêm tác giả
            const newAuthor = await apiRequest("/authors", {
                method: "POST",
                body: JSON.stringify({
                    name: authorName.trim(),
                }),
            });

            const createdData = newAuthor?.result ?? newAuthor;

            // Cập nhật UI ngay lập tức
            setAuthors((prev) => [...prev, createdData || { name: authorName.trim() }]);

            // Reset form và đóng modal
            setAuthorName("");
            setIsModalOpen(false);
        } catch (err) {
            console.error("Error adding author", err);
            setErrorMessage(err.message || "Thêm tác giả thất bại. Vui lòng thử lại!");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="loading-state">Đang tải dữ liệu...</div>;
    }

    return (
        <>
            {/* THANH TIÊU ĐỀ + NÚT THÊM TÁC GIẢ LÊN TRÊN */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý tác giả</h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                        setErrorMessage("");
                        setAuthorName("");
                        setIsModalOpen(true);
                    }}
                >
                    Thêm tác giả
                </button>
            </div>

            {/* DANH SÁCH TÁC GIẢ */}
            <div style={{ marginBottom: 24 }}>
                {authors.length === 0 ? (
                    <div className="empty-state">Chưa có tác giả nào.</div>
                ) : (
                    authors.map((author, index) => (
                        <span key={author.id || author.name || index} className="admin-category-tag">
                            {author.name}
                        </span>
                    ))
                )}
            </div>

            {/* Modal Thêm tác giả */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Thêm tác giả mới</h3>
                        </div>

                        <form onSubmit={handleAddAuthor}>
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
                                    {submitting ? "Đang lưu..." : "Lưu tác giả"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

export default AdminAuthorsPage;