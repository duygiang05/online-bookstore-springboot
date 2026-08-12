import { Link, useNavigate, useLocation } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

function Header() {
    const { logout, isAuthenticated, user } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    function handleLogout() {
        logout();
        navigate("/login");
    }

    const isAdmin = user?.role?.toUpperCase() === "ADMIN";

    function navClass(path) {
        return `user-nav-link${location.pathname === path ? " active" : ""}`;
    }

    return (
        <header className="user-header">
            <div className="user-header-inner">
                <Link to="/" className="user-logo">
                    <span className="user-logo-tagline">Chào mừng đến với</span>
                    <span className="user-logo-title">BookStore</span>
                </Link>

                <nav className="user-nav">
                    <Link to="/" className={navClass("/")}>Trang chủ</Link>
                    {isAuthenticated && (
                        <>
                            <Link to="/cart" className={navClass("/cart")}>Giỏ hàng</Link>
                            <Link to="/favorite" className={navClass("/favorite")}>Yêu thích</Link>
                            <Link to="/myorders" className={navClass("/myorders")}>Đơn hàng</Link>
                            <Link to="/myprofile" className={navClass("/myprofile")}>Tài khoản</Link>
                            <Link to="/profile/addresses" className={navClass("/profile/addresses")}>Sổ địa chỉ</Link>
                        </>
                    )}
                </nav>

                <div className="user-header-actions">
                    {isAdmin && (
                        <Link to="/admin">
                            <button type="button" className="btn btn-outline btn-sm">Admin</button>
                        </Link>
                    )}
                    {isAuthenticated ? (
                        <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                            Đăng xuất
                        </button>
                    ) : (
                        <Link to="/login">
                            <button type="button" className="btn btn-primary btn-sm">Đăng nhập</button>
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Header;
