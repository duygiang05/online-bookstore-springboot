import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { formatRole } from "../../utils/format";

const NAV_ITEMS = [
    { path: "/admin", label: "Tổng quan", exact: true },
    { path: "/admin/users", label: "Người dùng" },
    { path: "/admin/categories", label: "Thể loại" },
    { path: "/admin/authors", label: "Tác giả" },
    { path: "/admin/publishers", label: "Nhà xuất bản" },
    { path: "/admin/orders", label: "Đơn hàng" },
    { path: "/admin/books", label: "Sách" },
    { path: "/admin/promotions", label: "Khuyến mãi" },
    { path: "/admin/vouchers", label: "Vouchers" },
];

function AdminLayout() {
    const { logout, user } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/login");
    }

    function isActive(path, exact) {
        if (exact) return location.pathname === path;
        return location.pathname === path || location.pathname.startsWith(`${path}/`);
    }

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-sidebar-brand">
                    <h1>BookStore</h1>
                    <span>Quản trị hệ thống</span>
                </div>

                <nav className="admin-nav">
                    {NAV_ITEMS.map(({ path, label, exact }) => (
                        <Link
                            key={path}
                            to={path}
                            className={`admin-nav-link${isActive(path, exact) ? " active" : ""}`}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>

                <div className="admin-sidebar-footer">
                    <Link to="/" className="admin-nav-link">
                        ← Về trang mua hàng
                    </Link>
                    <button
                        type="button"
                        className="admin-nav-link"
                        style={{ width: "100%", textAlign: "left", background: "none", border: "none" }}
                        onClick={handleLogout}
                    >
                        Đăng xuất
                    </button>
                </div>
            </aside>

            <div className="admin-main">
                <header className="admin-topbar">
                    <h2>Bảng điều khiển</h2>
                    <div className="admin-topbar-user">
                        <span>{user?.fullName || user?.username || "Admin"}</span>
                        {user?.role && (
                            <span className="role-badge">{formatRole(user.role)}</span>
                        )}
                    </div>
                </header>
                <div className="admin-content">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}

export default AdminLayout;
