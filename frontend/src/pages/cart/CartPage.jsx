import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api.js";
import { formatCurrency } from "../../utils/format.js";
import "../../components/common/BookCard.css";
import "./CartPage.css";

function CartPage() {
    const [books, setBooks] = useState([]);
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    // STATE LƯU THÔNG BÁO LỖI VƯỢT TỒN KHO CHO TỪNG SẢN PHẨM
    const [stockErrors, setStockErrors] = useState({});

    const navigate = useNavigate();
    const { showToast } = useToast();
    const BACKEND_BASE_URL = "http://localhost:8080";

    useEffect(() => {
        const getBooks = async () => {
            try {
                setLoading(true);
                const data = await apiRequest("/cart");
                setBooks(data || []);
            } catch (err) {
                console.error("Error fetching cart items", err);
            } finally {
                setLoading(false);
            }
        };
        getBooks();
    }, []);

    function tick(id) {
        if (list.includes(id)) {
            setList(pre => pre.filter(itemId => itemId !== id));
        } else {
            setList(pre => [...pre, id]);
        }
    }

    const isAllSelected = books.length > 0 && list.length === books.length;
    function handleSelectAll() {
        if (isAllSelected) {
            setList([]);
        } else {
            setList(books.map(item => item.id));
        }
    }

    const getBookActualPrice = (book) => {
        if (!book) return 0;
        return (book.currentPrice != null && book.currentPrice > 0)
            ? book.currentPrice
            : (book.originalPrice || book.price || 0);
    };

    const sum = books.reduce((total, item) => {
        if (list.includes(item.id)) {
            const bookData = item.response || {};
            const actualPrice = getBookActualPrice(bookData);
            return total + item.quantity * actualPrice;
        }
        return total;
    }, 0);

    // 🟢 CHỈ TRUYỀN GIÁ HIỆN TẠI VÀ GIÁ GỐC SANG CHECKOUT
    function checkout() {
        const selectedItemsForCheckout = books
            .filter(item => list.includes(item.id))
            .map(item => {
                const bookData = item.response || {};
                const actualPrice = getBookActualPrice(bookData);
                const origPrice = bookData.originalPrice || bookData.price || actualPrice;

                return {
                    cartItemId: item.id,
                    bookId: bookData.id,
                    quantity: item.quantity,
                    price: actualPrice,          // Giá hiện tại (giá bán sau giảm)
                    currentPrice: actualPrice,   // Giá hiện tại
                    originalPrice: origPrice,    // Giá gốc gạch ngang
                    discountPercent: bookData.discountPercent || 0,
                    bookTitle: bookData.title || "",
                    imageUrl: bookData.imageUrl || ""
                };
            });

        if (selectedItemsForCheckout.length === 0) {
            showToast("Vui lòng chọn ít nhất 1 sản phẩm để thanh toán!", "error");
            return;
        }

        navigate("/checkout", { state: { cartitems: selectedItemsForCheckout } });
    }

    // 🟢 HÀM XỬ LÝ TĂNG GIẢM SỐ LƯỢNG - KIỂM TRA TỒN KHO TRỰC TIẾP TẠI FRONTEND
    const handleUpdateQuantity = async (cartItemId, newQuantity, maxStock) => {
        if (newQuantity < 1) return;

        // 1. Kiểm tra tồn kho ngay tại FE
        if (maxStock !== undefined && newQuantity > maxStock) {
            setStockErrors(prev => ({
                ...prev,
                [cartItemId]: `* Số lượng yêu cầu cho ${newQuantity} không có sẵn.`
            }));
            return; // Dừng lại không gửi API update
        }

        // 2. Nếu hợp lệ -> Xóa dòng thông báo lỗi cũ (nếu có)
        setStockErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[cartItemId];
            return newErrors;
        });

        // 3. Gọi API cập nhật vào Database
        try {
            await apiRequest(`/cart/items/${cartItemId}?quantity=${newQuantity}`, {
                method: "PATCH"
            });
            setBooks(pre => pre.map(item => {
                if (item.id === cartItemId) {
                    return { ...item, quantity: newQuantity };
                }
                return item;
            }));
        } catch (err) {
            console.error("Failed to update quantity", err);
            showToast("Lỗi cập nhật số lượng!", "error");
        }
    };

    const xoakhoigiohang = async (id) => {
        try {
            await apiRequest(`/cart/delete?id=${id}`, {
                method: "DELETE"
            });
            showToast("Xóa sản phẩm thành công");
            setBooks(pre => pre.filter(item => item.id !== id));
            setList(pre => pre.filter(itemId => itemId !== id));
        } catch (err) {
            console.error("Delete failed", err);
            showToast("Xóa không thành công", "error");
        }
    };

    const getFullImageUrl = (path) => {
        if (!path) return "/placeholder-book.png";
        if (path.startsWith("http://") || path.startsWith("https://")) return path;
        return `${BACKEND_BASE_URL}/${path.replace(/^\//, "")}`;
    };

    if (loading) return <div className="loading-state">Đang tải giỏ hàng...</div>;

    return (
        <div className="page-container">
            <h1 className="page-title">Giỏ hàng</h1>

            {books.length === 0 ? (
                <div className="empty-state">Giỏ hàng của bạn đang trống.</div>
            ) : (
                <>
                    <div className="cart-table-container">
                        <div className="cart-header">
                            <div>
                                <input
                                    type="checkbox"
                                    checked={isAllSelected}
                                    onChange={handleSelectAll}
                                />
                            </div>
                            <div className="cart-header-select-all" onClick={handleSelectAll}>
                                <span>Chọn tất cả ({books.length} sản phẩm)</span>
                            </div>
                            <div className="cart-header-title">Số lượng</div>
                            <div className="cart-header-title" style={{ textAlign: "right", paddingRight: "12px" }}>Thành tiền</div>
                            <div></div>
                        </div>

                        {books.map((item) => {
                            const book = item.response || {};
                            const actualPrice = getBookActualPrice(book);
                            const originalPrice = book.originalPrice || book.price || actualPrice;
                            const discountPercent = book.discountPercent || 0;
                            const hasDiscount = discountPercent > 0 && actualPrice < originalPrice;
                            const subtotal = actualPrice * item.quantity;
                            const maxStock = book.stock ?? 999; // Lấy số lượng tồn kho của sách

                            return (
                                <div key={item.id} className="cart-item-row">
                                    <div>
                                        <input
                                            type="checkbox"
                                            checked={list.includes(item.id)}
                                            onChange={() => tick(item.id)}
                                        />
                                    </div>

                                    <div className="cart-item-info">
                                        <img
                                            src={getFullImageUrl(book.imageUrl)}
                                            alt={book.title || "book"}
                                            className="cart-item-image"
                                        />
                                        <div className="cart-item-details">
                                            <h3 className="book-card-title" style={{ margin: 0 }}>{book.title}</h3>

                                            <div className="book-card-price-box">
                                                {hasDiscount ? (
                                                    <>
                                                        <div className="book-card-price-row">
                                                            <span className="book-card-current-price">
                                                                {formatCurrency(actualPrice)}
                                                            </span>
                                                            <span className="book-card-discount-badge">
                                                                -{discountPercent}%
                                                            </span>
                                                        </div>
                                                        <div className="book-card-original-price">
                                                            {formatCurrency(originalPrice)}
                                                        </div>
                                                    </>
                                                ) : (
                                                    <p className="book-card-price book-card-normal-price">
                                                        {formatCurrency(actualPrice)}
                                                    </p>
                                                )}
                                            </div>

                                            {/* DÒNG THÔNG BÁO LỖI TỒN KHO KIỂU FAHASA */}
                                            {stockErrors[item.id] && (
                                                <div style={{ color: "#dc2626", fontSize: "0.8rem", marginTop: "4px", fontWeight: "500" }}>
                                                    {stockErrors[item.id]}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* NÚT SỐ LƯỢNG TRUYỀN THÊM maxStock VÀO HÀM */}
                                    <div className="book-card-qty" style={{ justifyContent: "center" }}>
                                        <button
                                            type="button"
                                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1, maxStock)}
                                            disabled={item.quantity <= 1}
                                        >
                                            −
                                        </button>
                                        <span>{item.quantity}</span>
                                        <button
                                            type="button"
                                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1, maxStock)}
                                        >
                                            +
                                        </button>
                                    </div>

                                    <div className="cart-item-subtotal">
                                        {formatCurrency(subtotal)}
                                    </div>

                                    <div>
                                        <button
                                            type="button"
                                            className="cart-item-delete-btn"
                                            title="Xóa khỏi giỏ hàng"
                                            onClick={() => xoakhoigiohang(item.id)}
                                        >
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="3 6 5 6 21 6"></polyline>
                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="cart-summary" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", padding: "20px", borderRadius: "8px", border: "1px solid #e5e7eb" }}>
                        <div className="cart-summary-info">
                            <p style={{ margin: 0 }}>Đã chọn: <strong>{list.length}</strong> sản phẩm</p>
                            <p className="cart-summary-total" style={{ margin: "4px 0 0 0" }}>
                                Tổng tiền: <span style={{ color: "#c92127", fontSize: "1.3rem", fontWeight: "700" }}>{formatCurrency(sum)}</span>
                            </p>
                        </div>
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={checkout}
                            disabled={list.length === 0}
                            style={{ padding: "10px 32px", fontWeight: "700" }}
                        >
                            Thanh toán
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

export default CartPage;