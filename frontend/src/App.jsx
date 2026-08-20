import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { ModalProvider } from "./context/ModalContext.jsx";
import ProtectedRoute from "./components/layout/ProtectedRoute.jsx";
import UserLayout from "./components/layout/UserLayout.jsx";
import AdminLayout from "./components/layout/AdminLayout.jsx";
import AuthLayout from "./components/layout/AuthLayout.jsx";
import AccountLayout from "./components/layout/AccountLayout.jsx"; // <-- 1. Import thêm AccountLayout

import HomePage from "./pages/home/HomePage.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";
import BookDetailPage from "./pages/book/BookDetailPage.jsx";
import SearchResultPage from "./pages/search/SearchResultPage.jsx";
import CartPage from "./pages/cart/CartPage.jsx";
import CheckoutPage from "./pages/checkout/CheckoutPage.jsx";
import FavoritePage from "./pages/favorite/FavoritePage.jsx";
import MyOrdersPage from "./pages/orders/MyOrdersPage.jsx";
import OrderDetailPage from "./pages/orders/OrderDetailPage.jsx";
import MyProfilePage from "./pages/profile/MyProfilePage.jsx";

import DashboardPage from "./pages/admin/DashboardPage.jsx";
import AdminUsersPage from "./pages/admin/AdminUsersPage.jsx";
import AdminCategoryPage from "./pages/admin/AdminCategoryPage.jsx";
import AdminAuthorsPage from "./pages/admin/AdminAuthorsPage.jsx";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage.jsx";
import AdminOrderDetailPage from "./pages/admin/AdminOrderDetailPage.jsx";
import AdminBooksPage from "./pages/admin/AdminBooksPage.jsx";
import AdminPublisherPage from "./pages/admin/AdminPublisherPage.jsx";
import AdminPromotionsPage from "./pages/admin/AdminPromotionsPage.jsx";
import AddressManagement from "./pages/profile/AddressManagement.jsx";
import LoyaltyPage from "./pages/loyalty/LoyaltyPage.jsx";
import AdminVouchersPage from "./pages/admin/AdminVouchersPage.jsx";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage.jsx";

function App() {
    return (
        <AuthProvider>
            <ToastProvider>
                <ModalProvider>
                    <Routes>
                        {/* Auth Routes */}
                        <Route element={<AuthLayout />}>
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        </Route>

                        {/* User Routes (Sử dụng UserLayout cho Header/Footer chung) */}
                        <Route element={<UserLayout />}>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/books/:id" element={<BookDetailPage />} />
                            <Route path="/search" element={<SearchResultPage />} />

                            {/* Các route yêu cầu đăng nhập */}
                            <Route element={<ProtectedRoute />}>
                                {/* Trang mua sắm độc lập */}
                                <Route path="/cart" element={<CartPage />} />
                                <Route path="/checkout" element={<CheckoutPage />} />

                                {/* Cụm trang Tài khoản cá nhân (Được bọc trong AccountLayout có Sidebar trái) */}
                                <Route element={<AccountLayout />}>
                                    <Route path="/myprofile" element={<MyProfilePage />} />
                                    <Route path="/myorders" element={<MyOrdersPage />} />
                                    <Route path="/myorders/details" element={<OrderDetailPage />} />
                                    <Route path="/favorite" element={<FavoritePage />} />
                                    <Route path="/profile/addresses" element={<AddressManagement />} />
                                    <Route path="/loyalty" element={<LoyaltyPage />} />
                                </Route>
                            </Route>
                        </Route>

                        {/* Admin Routes */}
                        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                            <Route element={<AdminLayout />}>
                                <Route path="/admin" element={<DashboardPage />} />
                                <Route path="/admin/users" element={<AdminUsersPage />} />
                                <Route path="/admin/categories" element={<AdminCategoryPage />} />
                                <Route path="/admin/authors" element={<AdminAuthorsPage />} />
                                <Route path="/admin/orders" element={<AdminOrdersPage />} />
                                <Route path="/admin/orders/:id" element={<AdminOrderDetailPage />} />
                                <Route path="/admin/books" element={<AdminBooksPage />} />
                                <Route path="/admin/publishers" element={<AdminPublisherPage />} />
                                <Route path="/admin/promotions" element={<AdminPromotionsPage />} />
                                <Route path="/admin/vouchers" element={<AdminVouchersPage />} />
                            </Route>
                        </Route>
                    </Routes>
                </ModalProvider>
            </ToastProvider>
        </AuthProvider>
    );
}

export default App;