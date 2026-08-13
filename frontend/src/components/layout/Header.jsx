import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import SearchBook from "../common/SearchBook";

function Header() {
    const { logout, isAuthenticated, user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    function handleLogout() {
        setIsDropdownOpen(false);
        logout();
        navigate("/login");
    }

    const isAdmin = user?.role?.toUpperCase() === "ADMIN";

    return (
        <header className="user-header" style={{ borderBottom: "1px solid #f1f5f9", padding: "10px 0" }}>
            <div className="user-header-inner" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>

                {/* 1. LOGO */}
                <Link to="/" className="user-logo" style={{ flexShrink: 0 }}>
                    <span className="user-logo-tagline">Chào mừng đến với</span>
                    <span className="user-logo-title">BookStore</span>
                </Link>

                {/* 2. SEARCH BAR */}
                <div style={{ flex: 1, maxWidth: 520, margin: 0 }}>
                    <SearchBook />
                </div>

                {/* 3. CỤM 3 ICON (Đã thiết kế lại giống Ảnh 1) */}
                <div style={{ display: "flex", alignItems: "center", gap: 24 }}>

                    {/* ICON THÔNG BÁO */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", cursor: "pointer", color: "#64748b" }} title="Thông báo">
                        <div style={{ position: "relative" }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
                                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
                            </svg>
                            <span style={{
                                position: "absolute",
                                top: -5,
                                right: -4,
                                background: "#ef4444",
                                color: "#fff",
                                fontSize: "10px",
                                fontWeight: "bold",
                                borderRadius: "50%",
                                width: 16,
                                height: 16,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                border: "2px solid #fff" // Viền trắng tạo điểm nhấn giống ảnh
                            }}>
                                1
                            </span>
                        </div>
                        <span style={{ fontSize: "13px", marginTop: "4px" }}>Thông Báo</span>
                    </div>

                    {/* ICON GIỎ HÀNG */}
                    <Link to="/cart" style={{ display: "flex", flexDirection: "column", alignItems: "center", textDecoration: "none", color: "#64748b" }} title="Giỏ hàng">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="8" cy="21" r="1"/>
                            <circle cx="19" cy="21" r="1"/>
                            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                        </svg>
                        <span style={{ fontSize: "13px", marginTop: "4px" }}>Giỏ Hàng</span>
                    </Link>

                    {/* TÀI KHOẢN + DROPDOWN */}
                    <div
                        style={{ position: "relative", paddingTop: 4, paddingBottom: 8, marginBottom: -8 }}
                        onMouseEnter={() => setIsDropdownOpen(true)}
                        onMouseLeave={() => setIsDropdownOpen(false)}
                    >
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", cursor: "pointer", color: "#64748b" }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
                                <circle cx="12" cy="7" r="4"/>
                            </svg>
                            <span style={{
                                fontSize: "13px",
                                marginTop: "4px",
                                maxWidth: "80px",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                            }}>
                                {isAuthenticated ? (user?.fullName || user?.username || "Tài khoản") : "Tài khoản"}
                            </span>
                        </div>

                        {/* MENU DROPDOWN (Giữ nguyên logic của bạn) */}
                        {isDropdownOpen && (
                            <div style={{
                                position: "absolute",
                                top: "100%",
                                right: 0,
                                width: 200,
                                background: "#fff",
                                border: "1px solid rgba(0,0,0,0.1)",
                                borderRadius: 8,
                                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                                padding: "8px 0",
                                zIndex: 1000,
                                display: "flex",
                                flexDirection: "column"
                            }}>
                                {isAuthenticated ? (
                                    <>
                                        <Link to="/myprofile" className="user-nav-link" style={{ padding: "8px 16px" }}>
                                            Thông tin cá nhân
                                        </Link>
                                        <Link to="/favorite" className="user-nav-link" style={{ padding: "8px 16px" }}>
                                            Yêu thích
                                        </Link>
                                        <Link to="/myorders" className="user-nav-link" style={{ padding: "8px 16px" }}>
                                            Đơn hàng
                                        </Link>
                                        <Link to="/profile/addresses" className="user-nav-link" style={{ padding: "8px 16px" }}>
                                            Sổ địa chỉ
                                        </Link>

                                        {isAdmin && (
                                            <Link to="/admin" style={{ padding: "8px 16px" }}>
                                                <button type="button" className="btn btn-outline btn-sm" style={{ width: "100%" }}>
                                                    Admin
                                                </button>
                                            </Link>
                                        )}

                                        <div style={{ borderTop: "1px solid rgba(0,0,0,0.08)", marginTop: 6, paddingTop: 6, paddingLeft: 16, paddingRight: 16 }}>
                                            <button
                                                type="button"
                                                className="btn btn-ghost btn-sm"
                                                onClick={handleLogout}
                                                style={{ width: "100%", textAlign: "left" }}
                                            >
                                                Đăng xuất
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div style={{ padding: "8px 16px" }}>
                                        <Link to="/login" onClick={() => setIsDropdownOpen(false)}>
                                            <button type="button" className="btn btn-primary btn-sm" style={{ width: "100%" }}>
                                                Đăng nhập
                                            </button>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </header>
    );
}

export default Header;