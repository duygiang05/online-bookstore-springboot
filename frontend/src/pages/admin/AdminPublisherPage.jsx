import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api.js";

function AdminPublisherPage() {
    const [publishers, setPublishers] = useState([]);
    const [loading, setLoading] = useState(true);

    // State quản lý Modal Thêm / Sửa
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPublisher, setEditingPublisher] = useState(null); // null = Thêm mới, Object = Chỉnh sửa
    const [publisherName, setPublisherName] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // State quản lý Modal Xác nhận Xóa
    const [deleteTarget, setDeleteTarget] = useState(null);

    const { showToast } = useToast();

    // Fetch danh sách nhà xuất bản
    const getPublishers = async () => {
        try {
            setLoading(true);
            const data = await apiRequest("/publishers");
            const rawData = Array.isArray(data) ? data : (data?.result ?? []);
            setPublishers(rawData);
        } catch (err) {
            console.error("Error fetching publishers", err);
            showToast("Không thể tải danh sách nhà xuất bản", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getPublishers();
    }, []);

    // Mở Modal Thêm Mới
    const handleOpenAddModal = () => {
        setEditingPublisher(null);
        setPublisherName("");
        setErrorMessage("");
        setIsModalOpen(true);
    };

    // Mở Modal Sửa (khi ấn vào Tên)
    const handleOpenEditModal = (publisher) => {
        setEditingPublisher(publisher);
        setPublisherName(publisher.name || "");
        setErrorMessage("");
        setIsModalOpen(true);
    };

    // Xử lý submit (Thêm mới hoặc Cập nhật)
    const handleSavePublisher = async (e) => {
        e.preventDefault();
        if (!publisherName.trim()) {
            setErrorMessage("Vui lòng nhập tên nhà xuất bản!");
            return;
        }

        try {
            setSubmitting(true);
            setErrorMessage("");

            if (editingPublisher) {
                // Call API Sửa
                await apiRequest(`/publishers/${editingPublisher.id}`, {
                    method: "PUT",
                    body: JSON.stringify({ name: publisherName.trim() }),
                });
                showToast("Cập nhật nhà xuất bản thành công!");
            } else {
                // Call API Thêm
                await apiRequest("/publishers", {
                    method: "POST",
                    body: JSON.stringify({ name: publisherName.trim() }),
                });
                showToast("Thêm nhà xuất bản mới thành công!");
            }

            setIsModalOpen(false);
            getPublishers();
        } catch (err) {
            console.error("Error saving publisher", err);
            setErrorMessage(err.message || "Thao tác thất bại. Vui lòng thử lại!");
        } finally {
            setSubmitting(false);
        }
    };

    // Xử lý Xóa nhà xuất bản
    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            setSubmitting(true);
            await apiRequest(`/publishers/${deleteTarget.id}`, {
                method: "DELETE",
            });
            showToast("Xóa nhà xuất bản thành công!");
            setDeleteTarget(null);
            getPublishers();
        } catch (err) {
            console.error("Error deleting publisher", err);
            const friendlyMsg = err.message?.includes("foreign key") || err.message?.includes("Constraint")
                ? "Không thể xóa nhà xuất bản này do đang có Sách thuộc NXB này!"
                : (err.message || "Xóa nhà xuất bản thất bại!");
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
            {/* THANH TIÊU ĐỀ + NÚT THÊM NHÀ XUẤT BẢN */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 className="admin-page-title" style={{ margin: 0 }}>Quản lý nhà xuất bản</h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleOpenAddModal}
                >
                    Thêm nhà xuất bản
                </button>
            </div>

            {/* DANH SÁCH NHÀ XUẤT BẢN (GIỮ NGUYÊN CLASS admin-category-tag) */}
            <div style={{ marginBottom: 24, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {publishers.length === 0 ? (
                    <div className="empty-state">Chưa có nhà xuất bản nào.</div>
                ) : (
                    publishers.map((publisher, index) => (
                        <span
                            key={publisher.id || publisher.name || index}
                            className="admin-category-tag"
                            style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "default" }}
                        >
                            {/* ẤN VÀO TÊN HIỆN MODEL SỬA */}
                            <span
                                onClick={() => handleOpenEditModal(publisher)}
                                style={{ cursor: "pointer" }}
                                title="Bấm để sửa tên nhà xuất bản"
                            >
                                {publisher.name}
                            </span>

                            {/* ẤN NÚT X HIỆN MODEL XÁC NHẬN XÓA */}
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteTarget(publisher);
                                }}
                                title="Xóa nhà xuất bản"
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

            {/* Modal Thêm / Sửa Nhà xuất bản */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editingPublisher ? `Sửa nhà xuất bản #${editingPublisher.id}` : "Thêm nhà xuất bản mới"}</h3>
                        </div>

                        <form onSubmit={handleSavePublisher}>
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
                                    {submitting ? "Đang lưu..." : editingPublisher ? "Cập nhật" : "Lưu nhà xuất bản"}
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
                            <h3>Xác nhận xóa nhà xuất bản</h3>
                        </div>
                        <div className="modal-body" style={{ padding: "16px 0" }}>
                            <p style={{ margin: 0 }}>
                                Bạn có chắc chắn muốn xóa nhà xuất bản <strong>"{deleteTarget.name}"</strong>?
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

export default AdminPublisherPage;