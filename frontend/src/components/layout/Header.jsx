import {Link, useLocation, useNavigate} from "react-router-dom";
import { useContext, useState, useEffect, useRef } from "react";
import { AuthContext } from "../../context/AuthContext";
import SearchBook from "../common/SearchBook";
import { apiRequest } from "../../services/api.js";
import { formatDateTime } from "../../utils/format.js";

function Header() {
    const { logout, isAuthenticated, user } = useContext(AuthContext);
    const navigate = useNavigate();

    // State Dropdown Tài khoản
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // State Thông báo
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loadingNotifications, setLoadingNotifications] = useState(false);
    const notificationRef = useRef(null);
    const location = useLocation();

    function handleLogout() {
        setIsDropdownOpen(false);
        setIsNotificationOpen(false);
        logout();
        navigate("/login");
    }

    const isAdmin = user?.role?.toUpperCase() === "ADMIN";

    // 1. Tải số lượng thông báo chưa đọc khi đăng nhập
    const fetchUnreadCount = async () => {
        if (!isAuthenticated) return;
        try {
            const res = await apiRequest("/notifications/unread-count");
            const count = res?.result ?? res?.data ?? res ?? 0;
            setUnreadCount(Number(count));
        } catch (err) {
            console.warn("Không lấy được số lượng thông báo:", err);
        }
    };

    // 2. Tải danh sách thông báo chi tiết khi mở Dropdown
    const fetchNotifications = async () => {
        if (!isAuthenticated) return;
        try {
            setLoadingNotifications(true);
            const res = await apiRequest("/notifications");
            const data = res?.result ?? res?.data ?? res ?? [];
            setNotifications(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Lỗi lấy danh sách thông báo:", err);
        } finally {
            setLoadingNotifications(false);
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            fetchUnreadCount();
        } else {
            setNotifications([]);
            setUnreadCount(0);
        }
    }, [isAuthenticated]);

    // Đóng dropdown thông báo khi click ra ngoài
    useEffect(() => {
        function handleClickOutside(event) {
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setIsNotificationOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    //   useEffect đồng bộ số lượng thông báo
    useEffect(() => {
        if (isAuthenticated) {
            fetchUnreadCount();
        } else {
            setNotifications([]);
            setUnreadCount(0);
        }

        // Lắng nghe sự kiện phát ra từ trang Checkout khi đặt hàng xong
        const handleCustomUpdate = () => fetchUnreadCount();
        window.addEventListener("notification-updated", handleCustomUpdate);

        return () => {
            window.removeEventListener("notification-updated", handleCustomUpdate);
        };
    }, [isAuthenticated, location.pathname]);

    // Bật / tắt mở bảng thông báo
    const handleToggleNotification = () => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }
        const nextState = !isNotificationOpen;
        setIsNotificationOpen(nextState);
        if (nextState) {
            fetchNotifications();
        }
    };

    // Đánh dấu đọc 1 thông báo và điều hướng
    const handleNotificationClick = async (notif) => {
        if (!notif.isRead) {
            try {
                await apiRequest(`/notifications/${notif.id}/read`, { method: "PATCH" });
                setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, isRead: true } : n));
                setUnreadCount(prev => Math.max(0, prev - 1));
            } catch (err) {
                console.error("Lỗi đánh dấu đã đọc:", err);
            }
        }

        setIsNotificationOpen(false);
        if (notif.type === "ORDER") {
            navigate("/myorders");
        } else if (notif.type === "PROMOTION") {
            navigate("/cart");
        }
    };

    // Đánh dấu tất cả đã đọc
    const handleMarkAllAsRead = async () => {
        try {
            await apiRequest("/notifications/read-all", { method: "PATCH" });
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (err) {
            console.error("Lỗi đọc tất cả thông báo:", err);
        }
    };

    // Helper icon theo type
    const renderNotifIcon = (type) => {
        switch (type) {
            case "ORDER": return "📦";
            case "PROMOTION": return "🏷️";
            default: return "📚";
        }
    };

    return (
        <header className="user-header" style={{ borderBottom: "1px solid #f1f5f9", padding: "10px 0", position: "relative", background: "#fff", zIndex: 100 }}>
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

                {/* 3. CỤM 3 ICON */}
                <div style={{ display: "flex", alignItems: "center", gap: 24 }}>

                    {/* ================= ICON THÔNG BÁO + DROPDOWN ================= */}
                    <div ref={notificationRef} style={{ position: "relative" }}>
                        <div
                            onClick={handleToggleNotification}
                            style={{ display: "flex", flexDirection: "column", alignItems: "center", cursor: "pointer", color: isNotificationOpen ? "#2563eb" : "#64748b" }}
                            title="Thông báo"
                        >
                            <div style={{ position: "relative" }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
                                    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
                                </svg>
                                {unreadCount > 0 && (
                                    <span style={{
                                        position: "absolute",
                                        top: -5,
                                        right: -4,
                                        background: "#ef4444",
                                        color: "#fff",
                                        fontSize: "10px",
                                        fontWeight: "bold",
                                        borderRadius: "50%",
                                        minWidth: 16,
                                        height: 16,
                                        padding: "0 3px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        border: "2px solid #fff"
                                    }}>
                                        {unreadCount > 99 ? "99+" : unreadCount}
                                    </span>
                                )}
                            </div>
                            <span style={{ fontSize: "13px", marginTop: "4px" }}>Thông Báo</span>
                        </div>

                        {/* DROPDOWN DANH SÁCH THÔNG BÁO */}
                        {isNotificationOpen && (
                            <div style={{
                                position: "absolute",
                                top: "calc(100% + 12px)",
                                right: -40,
                                width: 360,
                                background: "#fff",
                                border: "1px solid #e2e8f0",
                                borderRadius: 10,
                                boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                                zIndex: 1100,
                                display: "flex",
                                flexDirection: "column"
                            }}>
                                {/* HEADER DROPDOWN */}
                                <div style={{ padding: "12px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <strong style={{ fontSize: "0.95rem", color: "#1e293b" }}>Thông báo</strong>
                                    {unreadCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={handleMarkAllAsRead}
                                            style={{ border: "none", background: "none", color: "#2563eb", fontSize: "0.78rem", cursor: "pointer", padding: 0 }}
                                        >
                                            Đánh dấu đã đọc tất cả
                                        </button>
                                    )}
                                </div>

                                {/* BODY DANH SÁCH */}
                                <div style={{ maxHeight: 360, overflowY: "auto" }}>
                                    {loadingNotifications ? (
                                        <div style={{ padding: "20px", textAlign: "center", color: "#94a3b8", fontSize: "0.85rem" }}>
                                            Đang tải thông báo...
                                        </div>
                                    ) : notifications.length === 0 ? (
                                        <div style={{ padding: "28px 16px", textAlign: "center", color: "#94a3b8", fontSize: "0.85rem" }}>
                                            Bạn chưa có thông báo nào.
                                        </div>
                                    ) : (
                                        notifications.map((notif) => (
                                            <div
                                                key={notif.id}
                                                onClick={() => handleNotificationClick(notif)}
                                                style={{
                                                    padding: "12px 16px",
                                                    display: "flex",
                                                    gap: 12,
                                                    borderBottom: "1px solid #f8fafc",
                                                    background: notif.isRead ? "#fff" : "#eff6ff",
                                                    cursor: "pointer",
                                                    transition: "background 0.15s ease"
                                                }}
                                            >
                                                <div style={{ fontSize: "1.25rem", flexShrink: 0, marginTop: 2 }}>
                                                    {renderNotifIcon(notif.type)}
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{
                                                        fontSize: "0.85rem",
                                                        fontWeight: notif.isRead ? 600 : 700,
                                                        color: notif.isRead ? "#334155" : "#1e40af",
                                                        marginBottom: 2
                                                    }}>
                                                        {notif.title}
                                                    </div>
                                                    <div style={{ fontSize: "0.78rem", color: "#64748b", lineHeight: 1.4, marginBottom: 4 }}>
                                                        {notif.message}
                                                    </div>
                                                    <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                                                        {formatDateTime(notif.createdAt)}
                                                    </div>
                                                </div>
                                                {!notif.isRead && (
                                                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#2563eb", alignSelf: "center", flexShrink: 0 }} />
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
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

                        {/* MENU DROPDOWN TÀI KHOẢN */}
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