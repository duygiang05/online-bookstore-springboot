import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext.jsx";
import { formatRole } from "../../utils/format.js";
import "./AccountLayout.css"; // <-- Import file CSS vào đây

const ACCOUNT_NAV_ITEMS = [
    { path: "/myprofile", label: "Thông tin cá nhân" },
    { path: "/myorders", label: "Đơn hàng của tôi" },
    { path: "/favorite", label: "Sản phẩm yêu thích" },
    { path: "/profile/addresses", label: "Sổ địa chỉ" },
    { path: "/loyalty", label: "Ưu đãi & G-Points" },
];

function AccountLayout() {
    const { logout, user } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/login");
    }

    function isActive(path) {
        if (path === "/myorders") return location.pathname.startsWith("/myorders");
        return location.pathname === path;
    }

    return (
        <div className="account-container">
            <div className="account-layout">

                {/* SIDEBAR BÊN TRÁI */}
                <aside className="account-sidebar">
                    <div className="user-profile-summary">
                        <div className="user-avatar">
                            {(user?.fullName || user?.username || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h4 style={{ margin: 0, fontSize: '14px', color: '#1e293b' }}>
                                {user?.fullName || user?.username || "Tài khoản"}
                            </h4>
                            {user?.role && (
                                <span style={{ fontSize: '12px', color: '#b45309' }}>
                                    {formatRole ? formatRole(user.role) : user.role}
                                </span>
                            )}
                        </div>
                    </div>

                    <nav className="account-nav">
                        {ACCOUNT_NAV_ITEMS.map(({ path, label }) => (
                            <Link
                                key={path}
                                to={path}
                                className={`account-nav-link${isActive(path) ? " active" : ""}`}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>

                    <div className="account-sidebar-footer">
                        {(user?.role === "ADMIN" || user?.role === "ROLE_ADMIN") && (
                            <Link to="/admin" className="account-nav-link" style={{ color: '#b45309' }}>
                                ⚙️ Trang quản trị Admin
                            </Link>
                        )}
                        <button type="button" className="btn-logout" onClick={handleLogout}>
                            🚪 Đăng xuất
                        </button>
                    </div>
                </aside>

                {/* MAIN CONTENT BÊN PHẢI */}
                <main className="account-main">
                    <Outlet />
                </main>

            </div>
        </div>
    );
}

export default AccountLayout;