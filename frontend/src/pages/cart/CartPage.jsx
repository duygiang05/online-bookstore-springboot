import { useEffect, useState } from "react";
import BookCard from "../../components/common/BookCard.jsx";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api.js";
import { formatCurrency } from "../../utils/format.js";

function CartPage() {
    const [books, setBooks] = useState([]);
    const [list, setList] = useState([]);
    const [cartitems, setCartitems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { showToast } = useToast();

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

    // HÀM TIK CHỌN SẢN PHẨM: Lưu đầy đủ price, bookTitle, imageUrl
    function tick(bookItem) {
        const id = bookItem.id;
        const quantity = bookItem.quantity;
        const bookData = bookItem.response;

        if (list.includes(id)) {
            setList(pre => pre.filter(itemId => itemId !== id));
            setCartitems(pre => pre.filter(item => item.cartItemId !== id));
        } else {
            setList(pre => [...pre, id]);
            setCartitems(pre => [
                ...pre,
                {
                    cartItemId: id,
                    quantity: quantity,
                    price: bookData?.price || 0,
                    bookTitle: bookData?.title || "",
                    imageUrl: bookData?.imageUrl || ""
                }
            ]);
        }
    }

    // TÍNH TỔNG TIỀN CHO CÁC MÓN ĐÃ TICK
    let sum = 0;
    for (const book of books) {
        if (list.includes(book.id)) {
            sum += book.quantity * (book.response?.price || 0);
        }
    }

    function checkout() {
        navigate("/checkout", { state: { cartitems: cartitems } });
    }

    const handleUpdateQuantity = async (cartItemId, newQuantity) => {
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

            // Đồng bộ lại số lượng trong danh sách chuẩn bị checkout
            setCartitems(pre => pre.map(item => {
                if (item.cartItemId === cartItemId) {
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
            setCartitems(pre => pre.filter(item => item.cartItemId !== id));
        } catch (err) {
            console.error("Delete failed", err);
            showToast("Xóa không thành công", "error");
        }
    };

    if (loading) return <div className="loading-state">Đang tải giỏ hàng...</div>;

    return (
        <div className="page-container">
            <h1 className="page-title">Giỏ hàng</h1>
            <p className="page-subtitle">Chọn sản phẩm để thanh toán</p>

            {books.length === 0 ? (
                <div className="empty-state">Giỏ hàng của bạn đang trống.</div>
            ) : (
                <>
                    {books.map((book) => (
                        <div key={book.id} className="list-item-row">
                            <div className="list-item-actions">
                                <input
                                    type="checkbox"
                                    checked={list.includes(book.id)}
                                    onChange={() => tick(book)}
                                />
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => xoakhoigiohang(book.id)}>Xóa</button>
                            </div>
                            <BookCard
                                book={book.response}
                                label={"cart"}
                                cart_quantity={book.quantity}
                                cartItemId={book.id}
                                onQuantityChange={handleUpdateQuantity}
                            />
                        </div>
                    ))}
                    <div className="cart-summary">
                        <div className="cart-summary-info">
                            <p>Đã chọn: {list.length} sản phẩm</p>
                            <p className="cart-summary-total">Tổng: {formatCurrency(sum)}</p>
                        </div>
                        <button type="button" className="btn btn-primary" onClick={checkout} disabled={sum === 0}>Thanh toán</button>
                    </div>
                </>
            )}
        </div>
    );
}

export default CartPage;