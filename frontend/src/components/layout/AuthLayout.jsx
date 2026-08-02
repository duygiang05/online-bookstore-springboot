import { Link, Outlet } from "react-router-dom";

function AuthLayout() {
    return (
        <div className="auth-layout">
            <div className="auth-card">
                <div className="auth-brand">
                    <Link to="/">
                        <h1>BookStore</h1>
                    </Link>
                    <p>Nhà sách trực tuyến</p>
                </div>
                <Outlet />
            </div>
        </div>
    );
}

export default AuthLayout;
