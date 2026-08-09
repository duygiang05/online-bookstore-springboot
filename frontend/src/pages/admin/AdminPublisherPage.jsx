import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";

function AdminPublisherPage() {
    const [publishers, setPublishers] = useState([]);
    const [loading, setLoading] = useState(true);

    // State quản lý Modal và Form
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [publisherName, setPublisherName] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Fetch danh sách nhà xuất bản
    const getPublishers = async () => {
        try {
            setLoading(true);
            const data = await apiRequest("/publishers");
            const rawData = Array.isArray(data) ? data : (data?.result ?? []);
            setPublishers(rawData);
        } catch (err) {
            console.error("Error fetching publishers", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getPublishers();
    }, []);

    // Xử lý submit thêm nhà xuất bản mới
    const handleAddPublisher = async (e) => {
        e.preventDefault();
        if (!publisherName.trim()) {
            setErrorMessage("Vui lòng nhập tên nhà xuất bản!");
            return;
        }

        try {
            setSubmitting(true);
            setErrorMessage("");

            // Call API thêm nhà xuất bản mới
            const newPublisher = await apiRequest("/publishers", {
                method: "POST",
                body: JSON.stringify({ name: publisherName.trim() }),
            });

            const createdData = newPublisher?.result ?? newPublisher;

            // Cập nhật danh sách nhà xuất bản trên UI
            setPublishers((prev) => [...prev, createdData || { name: publisherName.trim() }]);

            // Reset form và đóng modal
            setPublisherName("");
            setIsModalOpen(false);
        } catch (err) {
            console.error("Error adding publisher", err);
            setErrorMessage(err.message || "Thêm nhà xuất bản thất bại. Vui lòng thử lại!");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="loading-state">Đang tải dữ liệu...</div>;
    }

    return (
        <>
            {/* THANH TIÊU ĐỀ + NÚT THÊM NHÀ XUẤT BẢN */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý nhà xuất bản</h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                        setErrorMessage("");
                        setPublisherName("");
                        setIsModalOpen(true);
                    }}
                >
                    Thêm nhà xuất bản
                </button>
            </div>

            {/* DANH SÁCH NHÀ XUẤT BẢN */}
            <div style={{ marginBottom: 24 }}>
                {publishers.length === 0 ? (
                    <div className="empty-state">Chưa có nhà xuất bản nào.</div>
                ) : (
                    publishers.map((publisher, index) => (
                        <span key={publisher.id || publisher.name || index} className="admin-category-tag">
                            {publisher.name}
                        </span>
                    ))
                )}
            </div>

            {/* Modal Thêm nhà xuất bản */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Thêm nhà xuất bản mới</h3>
                        </div>

                        <form onSubmit={handleAddPublisher}>
                            <div className="modal-body">
                                {errorMessage && <div className="error-message" style={{ marginBottom: 12 }}>{errorMessage}</div>}
                                <div className="form-group">
                                    <label className="form-label">Tên nhà xuất bản</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Nhập tên nhà xuất bản (ví dụ: NXB Kim Đồng, NXB Trẻ...)"
                                        value={publisherName}
                                        onChange={(e) => setPublisherName(e.target.value)}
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
                                    {submitting ? "Đang lưu..." : "Lưu nhà xuất bản"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

export default AdminPublisherPage;