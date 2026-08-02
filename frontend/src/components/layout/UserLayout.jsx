import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";

function UserLayout() {
    return (
        <div className="user-layout">
            <Header />
            <main className="user-main">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}

export default UserLayout;
