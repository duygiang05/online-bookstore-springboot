import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";

function AdminAuthorsPage() {
    const [authors, setAuthors] = useState([]);
    const [loading, setLoading] = useState(true);

    // State quản lý Modal & Form thêm tác giả
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [authorName, setAuthorName] = useState("");
    const [authorBio, setAuthorBio] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Fetch danh sách tác giả
    const getAuthors = async () => {
        try {
            setLoading(true);
            const data = await apiRequest("/authors");
            setAuthors(data);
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
                    bio: authorBio.trim(),
                }),
            });

            // Cập nhật UI ngay lập tức
            setAuthors((prev) => [...prev, newAuthor || { name: authorName.trim(), bio: authorBio.trim() }]);

            // Reset form và đóng modal
            setAuthorName("");
            setAuthorBio("");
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
            {/* THANH TIÊU ĐỀ + NÚT THÊM TÁC GIẢ LÊN TRÊN (ĐỒNG BỘ VỚI CÁC TRANG ADMIN KHÁC) */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý tác giả</h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                        setErrorMessage("");
                        setAuthorName("");
                        setAuthorBio("");
                        setIsModalOpen(true);
                    }}
                >
                    Thêm tác giả
                </button>
            </div>

            {/* DANH SÁCH TÁC GIẢ */}
            {authors.length === 0 ? (
                <div className="empty-state">Chưa có tác giả nào.</div>
            ) : (
                authors.map((author, index) => (
                    <div key={author.id || author.name || index} className="admin-list-item">
                        <p><strong>Tên:</strong> {author.name}</p>
                        <p><strong>Tiểu sử:</strong> {author.bio || "—"}</p>
                    </div>
                ))
            )}

            {/* Modal Thêm tác giả */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Thêm tác giả mới</h3>
                        </div>

                        <form onSubmit={handleAddAuthor}>
                            <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                {errorMessage && <div className="error-message">{errorMessage}</div>}

                                <div className="form-group">
                                    <label className="form-label">Tên tác giả *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Nhập tên tác giả (ví dụ: Nguyễn Nhật Ánh...)"
                                        value={authorName}
                                        onChange={(e) => setAuthorName(e.target.value)}
                                        autoFocus
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Tiểu sử</label>
                                    <textarea
                                        className="form-input"
                                        rows="3"
                                        placeholder="Nhập mô tả ngắn/tiểu sử tác giả (không bắt buộc)..."
                                        value={authorBio}
                                        onChange={(e) => setAuthorBio(e.target.value)}
                                        style={{ resize: "vertical" }}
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