import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api";

function RegisterPage() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [error, setError] = useState("");
    const [formState, setFormState] = useState({
        username: "",
        password: "",
        email: "",
        fullName: "",
        phone: "",
    });

    function thaydoi(e) {
        const { name, value } = e.target;
        setFormState(pre => ({
            ...pre, [name]: value
        }));
    }

    const dangki = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const data = await apiRequest("/auth/register", {
                method: "POST",
                body: JSON.stringify(formState)
            });

            if (data.message === 'Register Success' || data.success) {
                showToast("Đăng ký thành công!");
                navigate("/login");
            } else {
                setError(data.message || "Đăng ký thất bại.");
            }
        } catch (err) {
            console.error("Register error", err);
            setError(err.message || "Lỗi đăng ký.");
        }
    };

    return (
        <>
            {error && <div className="error-message">{error}</div>}
            <form className="auth-form" onSubmit={dangki}>
                <div className="form-group">
                    <label className="form-label">Tên đăng nhập</label>
                    <input type="text" name="username" className="form-input" placeholder="Username..." onChange={thaydoi} value={formState.username} />
                </div>
                <div className="form-group">
                    <label className="form-label">Mật khẩu</label>
                    <input type="password" name="password" className="form-input" placeholder="Password..." onChange={thaydoi} value={formState.password} />
                </div>
                <div className="form-group">
                    <label className="form-label">Họ và tên</label>
                    <input type="text" name="fullName" className="form-input" placeholder="Full name..." onChange={thaydoi} value={formState.fullName} />
                </div>
                <div className="form-group">
                    <label className="form-label">Email</label>
                    <input type="email" name="email" className="form-input" placeholder="Email" onChange={thaydoi} value={formState.email} />
                </div>
                <div className="form-group">
                    <label className="form-label">Số điện thoại</label>
                    <input type="text" name="phone" className="form-input" placeholder="Phone" onChange={thaydoi} value={formState.phone} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 8 }}>Đăng ký</button>
            </form>
            <div className="auth-footer">
                Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
            </div>
        </>
    );
}

export default RegisterPage;
