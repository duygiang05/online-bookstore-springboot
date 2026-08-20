import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api";

function ForgotPasswordPage() {
    const [step, setStep] = useState(1); // 1: Nhập Email, 2: Nhập OTP, 3: Đổi mật khẩu
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const { showToast } = useToast();
    const navigate = useNavigate();

    // Bước 1: Gửi mã OTP
    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await apiRequest("/auth/forgot-password/send-otp", {
                method: "POST",
                body: JSON.stringify({ email: email.trim() }),
            });
            showToast("Đã gửi mã OTP đến email của bạn!");
            setStep(2);
        } catch (err) {
            setError(err.message || "Không thể gửi OTP. Vui lòng kiểm tra lại email.");
        } finally {
            setLoading(false);
        }
    };

    // Bước 2: Xác thực mã OTP
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await apiRequest("/auth/forgot-password/verify-otp", {
                method: "POST",
                body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
            });
            showToast("Mã OTP hợp lệ!");
            setStep(3);
        } catch (err) {
            setError(err.message || "Mã OTP không đúng hoặc đã hết hạn.");
        } finally {
            setLoading(false);
        }
    };

    // Bước 3: Đặt lại mật khẩu mới
    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError("");

        if (newPassword.length < 6) {
            setError("Mật khẩu mới phải có ít nhất 6 ký tự!");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Mật khẩu xác nhận không khớp!");
            return;
        }

        setLoading(true);

        try {
            await apiRequest("/auth/forgot-password/reset-password", {
                method: "POST",
                body: JSON.stringify({
                    email: email.trim(),
                    otp: otp.trim(),
                    newPassword: newPassword
                }),
            });
            showToast("Đặt lại mật khẩu thành công! Vui lòng đăng nhập lại.");
            navigate("/login");
        } catch (err) {
            setError(err.message || "Không thể đặt lại mật khẩu.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: 420, margin: "40px auto", padding: "0 16px" }}>
            <h2 style={{ textAlign: "center", marginBottom: 6, fontSize: "1.35rem", fontWeight: 700 }}>
                {step === 1 && "Quên Mật Khẩu"}
                {step === 2 && "Xác Thực Mã OTP"}
                {step === 3 && "Đặt Lại Mật Khẩu"}
            </h2>

            <p style={{ textAlign: "center", color: "#64748b", fontSize: "0.85rem", marginBottom: 20 }}>
                {step === 1 && "Nhập email tài khoản của bạn để nhận mã OTP khôi phục."}
                {step === 2 && `Mã OTP gồm 6 chữ số đã được gửi tới: ${email}`}
                {step === 3 && "Tạo mật khẩu mới cho tài khoản của bạn."}
            </p>

            {error && <div className="error-message" style={{ marginBottom: 16 }}>{error}</div>}

            {/* BƯỚC 1: NHẬP EMAIL */}
            {step === 1 && (
                <form className="auth-form" onSubmit={handleSendOtp}>
                    <div className="form-group">
                        <label className="form-label">Email tài khoản</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="VD: user@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: "100%", marginTop: 8 }}
                        disabled={loading}
                    >
                        {loading ? "Đang gửi mã..." : "Gửi mã OTP"}
                    </button>
                </form>
            )}

            {/* BƯỚC 2: NHẬP OTP */}
            {step === 2 && (
                <form className="auth-form" onSubmit={handleVerifyOtp}>
                    <div className="form-group">
                        <label className="form-label">Mã OTP (6 chữ số)</label>
                        <input
                            type="text"
                            maxLength="6"
                            className="form-input"
                            placeholder="123456"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            style={{ textAlign: "center", fontSize: "1.25rem", letterSpacing: 6, fontWeight: 700 }}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: "100%", marginTop: 8 }}
                        disabled={loading}
                    >
                        {loading ? "Đang kiểm tra..." : "Xác nhận OTP"}
                    </button>
                    <div style={{ textAlign: "center", marginTop: 12 }}>
                        <button
                            type="button"
                            onClick={() => { setStep(1); setError(""); }}
                            style={{ background: "none", border: "none", color: "#2563eb", cursor: "pointer", fontSize: "0.85rem" }}
                        >
                            Đổi email khác
                        </button>
                    </div>
                </form>
            )}

            {/* BƯỚC 3: MẬT KHẨU MỚI */}
            {step === 3 && (
                <form className="auth-form" onSubmit={handleResetPassword}>
                    <div className="form-group">
                        <label className="form-label">Mật khẩu mới</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Tối thiểu 6 ký tự..."
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Xác nhận mật khẩu mới</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Nhập lại mật khẩu..."
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: "100%", marginTop: 8 }}
                        disabled={loading}
                    >
                        {loading ? "Đang đổi mật khẩu..." : "Cập nhật mật khẩu"}
                    </button>
                </form>
            )}

            <div className="auth-footer" style={{ marginTop: 24, textAlign: "center" }}>
                <Link to="/login" style={{ color: "#2563eb", textDecoration: "none", fontSize: "0.875rem" }}>
                    ← Quay lại Đăng nhập
                </Link>
            </div>
        </div>
    );
}

export default ForgotPasswordPage;