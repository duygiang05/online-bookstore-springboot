import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";
import { formatRole } from "../../utils/format.js";

function AdminUsersPage() {
    // ==========================================
    // 1. DỮ LIỆU VÀ TRẠNG THÁI (STATES)
    // ==========================================
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // States phục vụ Modal Confirm Khóa/Mở khóa
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        user: null,
    });
    const [updating, setUpdating] = useState(false);
    const [toast, setToast] = useState({ type: "", text: "" });

    // ==========================================
    // 2. FETCH DANH SÁCH USER
    // ==========================================
    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await apiRequest(`/admin/users`);
            // Giải bọc ApiResponse
            const data = res?.result ?? res;
            setUsers(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Error fetching admin users", err);
            showToast("error", err.message || "Không thể tải danh sách người dùng.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const showToast = (type, text) => {
        setToast({ type, text });
        setTimeout(() => setToast({ type: "", text: "" }), 3000);
    };

    // ==========================================
    // 3. XỬ LÝ KHÓA / MỞ KHÓA (CONFIRM & CALL API)
    // ==========================================
    const openConfirmModal = (user) => {
        setConfirmModal({ isOpen: true, user });
    };

    const closeConfirmModal = () => {
        if (updating) return;
        setConfirmModal({ isOpen: false, user: null });
    };

    const handleConfirmToggleStatus = async () => {
        const { user } = confirmModal;
        if (!user) return;

        // Đảo ngược trạng thái hiện tại (nếu đang null/undefined thì coi như true)
        const currentEnabled = user.enabled ?? true;
        const nextEnabledState = !currentEnabled;
        const actionText = nextEnabledState ? "Mở khóa" : "Khóa";

        try {
            setUpdating(true);

            /**
             * API Endpoint: PATCH /admin/users/{id}/status
             * Request Body khớp DTO UpdateUserStatusRequest: { "enabled": boolean }
             */
            const res = await apiRequest(`/admin/users/${user.id}/status`, {
                method: "PATCH",
                body: JSON.stringify({
                    enabled: nextEnabledState
                }),
            });

            const updatedUser = res?.result ?? res;

            // Cập nhật State danh sách cục bộ
            setUsers((prevUsers) =>
                prevUsers.map((u) =>
                    u.id === user.id
                        ? { ...u, enabled: nextEnabledState, ...updatedUser }
                        : u
                )
            );

            showToast("success", `Đã ${actionText.toLowerCase()} tài khoản "${user.username}" thành công!`);
            closeConfirmModal();
        } catch (err) {
            console.error("Error updating user status", err);
            showToast("error", err.message || `${actionText} tài khoản thất bại!`);
        } finally {
            setUpdating(false);
        }
    };

    if (loading) return <div className="loading-state">Đang tải danh sách người dùng...</div>;

    // ==========================================
    // 4. RENDER GIAO DIỆN
    // ==========================================
    return (
        <>
            <h2 className="admin-page-title">Quản lý người dùng</h2>

            {/* Thông báo Toast */}
            {toast.text && (
                <div className={`toast toast--${toast.type}`} style={{ marginBottom: 16 }}>
                    {toast.text}
                </div>
            )}

            {users.length === 0 ? (
                <div className="empty-state">Chưa có người dùng nào.</div>
            ) : (
                <table className="data-table">
                    <thead>
                    <tr>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Họ tên</th>
                        <th>Điện thoại</th>
                        <th style={{ textAlign: "center" }}>Vai trò</th>
                        <th>Trạng thái</th>
                        <th style={{ textAlign: "right" }}>Thao tác</th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map((user) => {
                        const isAdmin = user.role === "ADMIN" || user.role === "QUẢN TRỊ VIÊN";
                        // Mặc định tài khoản được coi là enabled nếu trường null/undefined
                        const isEnabled = user.enabled ?? true;

                        return (
                            <tr key={user.id}>
                                <td><strong>{user.username}</strong></td>
                                <td>{user.email}</td>
                                <td>{user.fullName || "—"}</td>
                                <td>{user.phone || "—"}</td>
                                <td style={{ textAlign: "center" }}>
                                    {/* 🟢 TÙY CHỈNH MÀU SẮC BADGE VAI TRÒ XỊN XÒ VÀ NỔI BẬT */}
                                    <span style={{
                                        display: "inline-block",
                                        padding: "4px 12px",
                                        borderRadius: "20px",
                                        fontSize: "0.8rem",
                                        fontWeight: 700,
                                        letterSpacing: "0.3px",
                                        backgroundColor: isAdmin ? "#eff6ff" : "#f1f5f9",
                                        color: isAdmin ? "#2563eb" : "#64748b",
                                        border: `1px solid ${isAdmin ? "#bfdbfe" : "#e2e8f0"}`,
                                    }}>
                                        {formatRole(user.role)}
                                    </span>
                                </td>
                                <td>
                                    <span className={`order-status ${isEnabled ? "status--completed" : "status--cancelled"}`}>
                                        {isEnabled ? "Hoạt động" : "Đã khóa"}
                                    </span>
                                </td>
                                <td style={{ textAlign: "right" }}>
                                    {!isAdmin && (
                                        <button
                                            type="button"
                                            className={`btn btn-sm ${isEnabled ? "btn-danger" : "btn-primary"}`}
                                            onClick={() => openConfirmModal(user)}
                                        >
                                            {isEnabled ? "Khóa" : "Mở khóa"}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            )}

            {/* ==========================================
                5. MODAL XÁC NHẬN (GIỮ NGUYÊN 100% CỦA ANH)
               ========================================== */}
            {confirmModal.isOpen && confirmModal.user && (
                <div className="modal-overlay" onClick={closeConfirmModal}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Xác nhận thao tác</h3>
                        </div>

                        <div className="modal-body">
                            <p>
                                Bạn có chắc chắn muốn{" "}
                                <strong>
                                    {(confirmModal.user.enabled ?? true) ? "khóa" : "mở khóa"}
                                </strong>{" "}
                                tài khoản <strong>{confirmModal.user.username}</strong> không?
                            </p>
                        </div>

                        <div className="modal-footer" style={{ marginTop: 20 }}>
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={closeConfirmModal}
                                disabled={updating}
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                className={`btn ${(confirmModal.user.enabled ?? true) ? "btn-danger" : "btn-primary"}`}
                                onClick={handleConfirmToggleStatus}
                                disabled={updating}
                            >
                                {updating
                                    ? "Đang xử lý..."
                                    : (confirmModal.user.enabled ?? true)
                                        ? "Xác nhận Khóa"
                                        : "Xác nhận Mở khóa"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default AdminUsersPage;