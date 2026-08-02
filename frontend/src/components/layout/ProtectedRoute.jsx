import { useContext } from 'react';
import { Link, Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

function ProtectedRoute({ allowedRoles }) {
    const { isAuthenticated, user, loading } = useContext(AuthContext);

    if (loading) {
        return <div className="loading-state">Đang xác thực thông tin...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && (!user || !allowedRoles.includes(user.role?.toUpperCase()))) {
        return (
            <div className="page-container">
                <div className="empty-state">
                    <h2 className="page-title">Không có quyền truy cập</h2>
                    <p style={{ marginBottom: 16 }}>Bạn không có quyền truy cập vào trang quản trị này.</p>
                    <Link to="/" className="btn btn-primary">Quay lại trang chủ</Link>
                </div>
            </div>
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;
