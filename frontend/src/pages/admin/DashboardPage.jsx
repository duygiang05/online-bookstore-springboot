import { Link } from "react-router-dom";

function DashboardPage() {
    return (
        <>
            <div className="admin-dashboard-welcome">
                <h3>Chào mừng đến khu vực quản trị</h3>
                <p>Quản lý sách, người dùng, thể loại, nhà xuất bản, khuyến mãi và đơn hàng tại đây.</p>
            </div>

            <div className="admin-card-grid">
                <Link to="/admin/authors" className="admin-stat-card">
                    <h3>Tác giả</h3>
                    <p>Quản lý danh sách tác giả</p>
                </Link>
                <Link to="/admin/categories" className="admin-stat-card">
                    <h3>Thể loại</h3>
                    <p>Quản lý thể loại sách</p>
                </Link>
                <Link to="/admin/publishers" className="admin-stat-card">
                    <h3>Nhà xuất bản</h3>
                    <p>Quản lý nhà xuất bản</p>
                </Link>
                <Link to="/admin/users" className="admin-stat-card">
                    <h3>Người dùng</h3>
                    <p>Quản lý tài khoản</p>
                </Link>
                <Link to="/admin/orders" className="admin-stat-card">
                    <h3>Đơn hàng</h3>
                    <p>Xem và theo dõi đơn hàng</p>
                </Link>
                <Link to="/admin/books" className="admin-stat-card">
                    <h3>Sách</h3>
                    <p>Danh sách sách trong hệ thống</p>
                </Link>

                <Link to="/admin/promotions" className="admin-stat-card">
                    <h3>Khuyến mãi</h3>
                    <p>Quản lý đợt giảm giá & Flash Sale</p>
                </Link>

                <Link to="/admin/vouchers" className="admin-stat-card">
                    <h3>Vouchers</h3>
                    <p>Quản lý các vouchers</p>
                </Link>
            </div>
        </>
    );
}

export default DashboardPage;