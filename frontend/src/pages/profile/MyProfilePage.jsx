import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";
import { formatRole } from "../../utils/format.js";

function MyProfilePage() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Dynamic Modals States
    const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
    const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

    // Form States
    const [profileFormData, setProfileFormData] = useState({ fullName: "", email: "", phone: "" });
    const [passwordFormData, setPasswordFormData] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });

    // Status States
    const [submitting, setSubmitting] = useState(false);
    const [modalError, setModalError] = useState("");
    const [toast, setToast] = useState({ type: "", text: "" });

    const showToast = (type, text) => {
        setToast({ type, text });
        setTimeout(() => setToast({ type: "", text: "" }), 3000);
    };

    const getUser = async () => {
        try {
            setLoading(true);
            const res = await apiRequest("/myprofile");
            const data = res?.result ?? res;
            setUser(data);
        } catch (err) {
            console.error("Error fetching profile", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getUser();
    }, []);

    // ==========================================
    // 1. XỬ LÝ SỬA THÔNG TÍN CÁ NHÂN
    // ==========================================
    const handleOpenEditProfileModal = () => {
        if (!user) return;
        setProfileFormData({
            fullName: user.fullName || "",
            email: user.email || "",
            phone: user.phone || "",
        });
        setModalError("");
        setIsEditProfileModalOpen(true);
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            setModalError("");

            const res = await apiRequest("/myprofile/update", {
                method: "PUT",
                body: JSON.stringify({
                    fullName: profileFormData.fullName.trim(),
                    email: profileFormData.email.trim(),
                    phone: profileFormData.phone.trim(),
                }),
            });

            const updatedUser = res?.result ?? res;
            setUser(updatedUser);
            setIsEditProfileModalOpen(false);
            showToast("success", "Cập nhật thông tin cá nhân thành công!");
        } catch (err) {
            console.error("Error updating profile", err);
            setModalError(err.message || "Cập nhật thông tin thất bại.");
        } finally {
            setSubmitting(false);
        }
    };

    // ==========================================
    // 2. XỬ LÝ ĐỔI MẬT KHẨU
    // ==========================================
    const handleOpenChangePasswordModal = () => {
        setPasswordFormData({ oldPassword: "", newPassword: "", confirmPassword: "" });
        setModalError("");
        setIsChangePasswordModalOpen(true);
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();

        if (passwordFormData.newPassword !== passwordFormData.confirmPassword) {
            setModalError("Mật khẩu mới và xác nhận mật khẩu không khớp!");
            return;
        }

        try {
            setSubmitting(true);
            setModalError("");

            await apiRequest("/myprofile/change-password", {
                method: "PUT",
                body: JSON.stringify({
                    oldPassword: passwordFormData.oldPassword,
                    newPassword: passwordFormData.newPassword,
                }),
            });

            setIsChangePasswordModalOpen(false);
            showToast("success", "Đổi mật khẩu thành công!");
        } catch (err) {
            console.error("Error changing password", err);
            setModalError(err.message || "Đổi mật khẩu thất bại.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="loading-state">Đang tải thông tin cá nhân...</div>;

    if (user === null) {
        return (
            <div className="page-container">
                <div className="empty-state">User không tồn tại hoặc phiên đăng nhập hết hạn.</div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <h1 className="page-title">Thông tin cá nhân</h1>
            <p className="page-subtitle">Quản lý tài khoản của bạn</p>

            {/* Notification Toast */}
            {toast.text && <div className={`toast toast--${toast.type}`} style={{ marginBottom: 16 }}>{toast.text}</div>}

            <div className="profile-card">
                <div className="profile-row">
                    <span className="profile-label">Username</span>
                    <span className="profile-value">{user?.username}</span>
                </div>
                <div className="profile-row">
                    <span className="profile-label">Họ tên</span>
                    <span className="profile-value">{user?.fullName || "—"}</span>
                </div>
                <div className="profile-row">
                    <span className="profile-label">Email</span>
                    <span className="profile-value">{user?.email || "—"}</span>
                </div>
                <div className="profile-row">
                    <span className="profile-label">Điện thoại</span>
                    <span className="profile-value">{user?.phone || "—"}</span>
                </div>
                <div className="profile-row">
                    <span className="profile-label">Vai trò</span>
                    <span className="profile-value">
                        <span className="role-badge">{formatRole(user?.role)}</span>
                    </span>
                </div>

                {/* THANH NÚT THAO TÁC */}
                <div style={{ display: "flex", gap: 12, marginTop: 24, paddingTop: 16, borderTop: "1px solid var(--color-border)" }}>
                    <button type="button" className="btn btn-primary" onClick={handleOpenEditProfileModal}>
                        Chỉnh sửa thông tin
                    </button>
                    <button type="button" className="btn btn-outline" onClick={handleOpenChangePasswordModal}>
                        Đổi mật khẩu
                    </button>
                </div>
            </div>

            {/* ==========================================
               MODAL 1: CHỈNH SỬA THÔNG TIN CÁ NHÂN
            ========================================== */}
            {isEditProfileModalOpen && (
                <div className="modal-overlay" onClick={() => setIsEditProfileModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "500px" }}>
                        <div className="modal-header">
                            <h3 style={{ margin: 0 }}>Chỉnh sửa thông tin cá nhân</h3>
                        </div>

                        <form onSubmit={handleUpdateProfile}>
                            <div className="modal-body" style={{ marginTop: 16 }}>
                                {modalError && <div className="error-message" style={{ marginBottom: 16 }}>{modalError}</div>}

                                <div className="form-group" style={{ marginBottom: 16 }}>
                                    <label className="form-label">Họ và tên *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={profileFormData.fullName}
                                        onChange={(e) => setProfileFormData({ ...profileFormData, fullName: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: 16 }}>
                                    <label className="form-label">Email *</label>
                                    <input
                                        type="email"
                                        className="form-input"
                                        value={profileFormData.email}
                                        onChange={(e) => setProfileFormData({ ...profileFormData, email: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Số điện thoại *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={profileFormData.phone}
                                        onChange={(e) => setProfileFormData({ ...profileFormData, phone: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="modal-footer" style={{ marginTop: 24, display: "flex", justifyContent: "flex-end", gap: 12 }}>
                                <button type="button" className="btn btn-outline" onClick={() => setIsEditProfileModalOpen(false)} disabled={submitting}>
                                    Hủy
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? "Đang lưu..." : "Lưu thay đổi"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ==========================================
               MODAL 2: ĐỔI MẬT KHẨU
            ========================================== */}
            {isChangePasswordModalOpen && (
                <div className="modal-overlay" onClick={() => setIsChangePasswordModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "500px" }}>
                        <div className="modal-header">
                            <h3 style={{ margin: 0 }}>Đổi mật khẩu</h3>
                        </div>

                        <form onSubmit={handleChangePassword}>
                            <div className="modal-body" style={{ marginTop: 16 }}>
                                {modalError && <div className="error-message" style={{ marginBottom: 16 }}>{modalError}</div>}

                                <div className="form-group" style={{ marginBottom: 16 }}>
                                    <label className="form-label">Mật khẩu hiện tại *</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        value={passwordFormData.oldPassword}
                                        onChange={(e) => setPasswordFormData({ ...passwordFormData, oldPassword: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: 16 }}>
                                    <label className="form-label">Mật khẩu mới *</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        value={passwordFormData.newPassword}
                                        onChange={(e) => setPasswordFormData({ ...passwordFormData, newPassword: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Xác nhận mật khẩu mới *</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        value={passwordFormData.confirmPassword}
                                        onChange={(e) => setPasswordFormData({ ...passwordFormData, confirmPassword: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="modal-footer" style={{ marginTop: 24, display: "flex", justifyContent: "flex-end", gap: 12 }}>
                                <button type="button" className="btn btn-outline" onClick={() => setIsChangePasswordModalOpen(false)} disabled={submitting}>
                                    Hủy
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? "Đang xử lý..." : "Cập nhật mật khẩu"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MyProfilePage;