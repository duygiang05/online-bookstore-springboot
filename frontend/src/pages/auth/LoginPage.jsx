import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api";

function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);
    const { showToast } = useToast();
    const navigate = useNavigate();

    const handleLogin = async (event) => {
        event.preventDefault();
        setError('');

        try {
            const data = await apiRequest('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ username, password })
            });

            if (data.token) {
                showToast("Đăng nhập thành công");
                login(data.token);
                navigate('/');
            } else {
                setError("Đăng nhập thất bại. Kiểm tra lại tài khoản.");
            }
        } catch (err) {
            console.error("Login failed", err);
            setError(err.message || "Lỗi đăng nhập.");
        }
    };

    return (
        <>
            {error && <div className="error-message">{error}</div>}
            <form className="auth-form" onSubmit={handleLogin}>
                <div className="form-group">
                    <label className="form-label">Tên đăng nhập</label>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Username..."
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>
                <div className="form-group">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <label className="form-label" style={{ marginBottom: 0 }}>Mật khẩu</label>
                        {/* 🟢 Nút Quên mật khẩu */}
                        <Link to="/forgot-password" style={{ fontSize: "0.825rem", color: "#2563eb", textDecoration: "none" }}>
                            Quên mật khẩu?
                        </Link>
                    </div>
                    <input
                        type="password"
                        className="form-input"
                        placeholder="Password..."
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ marginTop: 6 }}
                        required
                    />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 8 }}>
                    Đăng nhập
                </button>
            </form>
            <div className="auth-footer">
                Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
                <br /><br />
                <Link to="/">← Về trang chủ</Link>
            </div>
        </>
    );
}

export default LoginPage;