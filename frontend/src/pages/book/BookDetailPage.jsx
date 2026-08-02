import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import '../../components/common/BookCard.css';
import Review from '../../components/common/Review.jsx';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from "../../services/api.js";
import { formatCurrency } from "../../utils/format.js";

const BACKEND_BASE_URL = "http://localhost:8080";

function BookDetailPage() {
    const [book, setBook] = useState({});
    const [soluong, setSoluong] = useState(1);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const { id } = useParams();
    const { showToast } = useToast();
    const navigate = useNavigate();

    // Kiểm tra tình trạng tồn kho của sách
    const isOutOfStock = Number(book.quantity || 0) <= 0;

    useEffect(() => {
        const laydulieu = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const res = await apiRequest(`/books/${id}`);
                const data = res?.result ?? res;
                setBook(data);
                setError(null);
            } catch (err) {
                console.error("Error fetching book details", err);
                setError("Không thể tải chi tiết cuốn sách này.");
            } finally {
                setLoading(false);
            }
        };
        laydulieu();
    }, [id]);

    // HÀM THÊM VÀO GIỎ HÀNG
    const themvaogio = async () => {
        if (isOutOfStock) return;

        try {
            setSubmitting(true);
            await apiRequest(`/cart`, {
                method: 'POST',
                body: JSON.stringify({
                    "bookId": Number(book.id),
                    "quantity": Number(soluong)
                })
            });
            showToast("Thêm vào giỏ hàng thành công!");
            setSoluong(1);
        } catch (err) {
            console.error("Failed to add to cart", err);
            showToast("Lỗi thêm vào giỏ hàng!", "error");
        } finally {
            setSubmitting(false);
        }
    };

    // HÀM MUA NGAY
    const handleMuaNgay = async () => {
        if (!book.id || isOutOfStock) return;

        try {
            setSubmitting(true);
            const res = await apiRequest(`/cart`, {
                method: 'POST',
                body: JSON.stringify({
                    "bookId": Number(book.id),
                    "quantity": Number(soluong)
                })
            });

            const cartData = res?.result ?? res;
            const validCartItemId = cartData?.cartItemId ?? cartData?.id;

            const itemsToCheckout = [
                {
                    cartItemId: Number(validCartItemId),
                    bookId: Number(book.id),
                    quantity: Number(soluong),
                    price: book.price,
                    bookTitle: book.title,
                    imageUrl: book.imageUrl
                }
            ];

            navigate("/checkout", {
                state: { cartitems: itemsToCheckout }
            });
        } catch (err) {
            console.error("Lỗi khi Mua ngay:", err);
            showToast("Không thể thực hiện Mua ngay!", "error");
        } finally {
            setSubmitting(false);
        }
    };

    const themvaoyeuthich = async (bookId) => {
        try {
            await apiRequest(`/favorite/add?id=${bookId}`, {
                method: 'POST'
            });
            showToast("Đã thêm vào yêu thích");
        } catch (err) {
            console.error("Failed to add to favorites", err);
            showToast("Đã có trong danh sách yêu thích", "error");
        }
    };

    if (loading) {
        return <div className="loading-state">Đang tải dữ liệu sách...</div>;
    }

    if (error) {
        return (
            <div className="page-container">
                <div className="error-message">{error}</div>
            </div>
        );
    }

    function setsl(e) {
        const sl = Math.max(1, Number(e.target.value));
        setSoluong(sl);
    }

    const getFullImageUrl = (path) => {
        if (!path) return "";
        if (path.startsWith("http://") || path.startsWith("https://")) return path;
        return `${BACKEND_BASE_URL}/${path.replace(/^\//, "")}`;
    };

    const bookDescription = book.description || book.moTa;

    return (
        <div className="page-container">
            <div className="book-detail">
                <div>
                    {book.imageUrl && (
                        <img
                            className="book-detail-image"
                            src={getFullImageUrl(book.imageUrl)}
                            alt={book.title}
                        />
                    )}
                </div>
                <div className="book-detail-info">
                    <h1>{book.title}</h1>
                    <div className="book-detail-meta">
                        <p>Thể loại: {book.categoryName || "—"}</p>
                        <p>Tác giả: {book.authorName || "—"}</p>
                        <p>Còn lại: {book.quantity ?? 0} cuốn</p>
                    </div>
                    <p className="book-detail-price">{formatCurrency(book.price)}</p>

                    {/* THÔNG BÁO HẾT HÀNG MÀU ĐỎ NHỎ */}
                    {isOutOfStock && (
                        <div style={{ color: "#dc2626", fontSize: "0.7rem", fontWeight: 500, marginBottom: 12 }}>
                            ⚠️ Sản phẩm này hiện đã hết hàng!
                        </div>
                    )}

                    {/* TĂNG GIẢM SỐ LƯỢNG */}
                    <div className="qty-control" style={{ marginBottom: 20 }}>
                        <button type="button" disabled={soluong <= 1 || submitting || isOutOfStock} onClick={() => setSoluong(x => Math.max(1, x - 1))}>−</button>
                        <input type="number" value={soluong} onChange={setsl} min={1} disabled={submitting || isOutOfStock} />
                        <button type="button" disabled={submitting || isOutOfStock} onClick={() => setSoluong(x => x + 1)}>+</button>
                    </div>

                    <div className="book-detail-actions">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={themvaogio}
                            disabled={submitting || isOutOfStock}
                        >
                            {submitting ? "Đang xử lý..." : isOutOfStock ? "Tạm hết hàng" : "Thêm vào giỏ hàng"}
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={handleMuaNgay}
                            disabled={submitting || isOutOfStock}
                        >
                            {submitting ? "Đang chuyển..." : "Mua ngay"}
                        </button>

                        <button type="button" className="btn btn-outline" onClick={() => themvaoyeuthich(book.id)} disabled={submitting}>
                            Yêu thích
                        </button>

                        <Link to="/">
                            <button type="button" className="btn btn-ghost">← Trang chủ</button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* MÔ TẢ SẢN PHẨM */}
            <section className="reviews-section" style={{ marginTop: 40, paddingTop: 24, borderTop: "1px solid #e5e7eb" }}>
                <h2 className="section-title">Mô tả sản phẩm</h2>
                <div
                    style={{
                        lineHeight: 1.7,
                        color: "inherit",
                        fontSize: "0.95rem",
                        whiteSpace: "pre-line"
                    }}
                >
                    {bookDescription ? bookDescription : "Chưa có thông tin mô tả cho cuốn sách này."}
                </div>
            </section>

            {/* ĐÁNH GIÁ SÁCH */}
            <Review id={book.id} />
        </div>
    );
}

export default BookDetailPage;