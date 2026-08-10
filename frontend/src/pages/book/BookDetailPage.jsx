import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import '../../components/common/BookCard.css';
import Review from '../../components/common/Review.jsx';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from "../../services/api.js";
import { formatCurrency } from "../../utils/format.js";
import FlashSaleBanner from "../../components/common/FlashSaleBanner.jsx";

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
    const isOutOfStock = Number(book.stock || 0) <= 0;

    useEffect(() => {
        const laydulieu = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const res = await apiRequest(`/books/${id}`);
                const data = res?.result ?? res;
                console.log(data);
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
                    price: book.currentPrice || book.originalPrice || book.price,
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
            {/* CONTAINER 2 CỘT BAN ĐẦU */}
            <div style={{ display: "flex", gap: "30px", alignItems: "flex-start" }}>

                {/* CỘT BÊN TRÁI: ẢNH SÁCH + NÚT BẤM (DÍNH KHI SCROLL) */}
                <div style={{ position: "sticky", top: "20px", width: "350px", flexShrink: 0 }}>
                    {book.imageUrl && (
                        <img
                            className="book-detail-image"
                            src={getFullImageUrl(book.imageUrl)}
                            alt={book.title}
                            style={{ width: "100%", display: "block", marginBottom: 20 }}
                        />
                    )}

                    {/* THÔNG BÁO HẾT HÀNG MÀU ĐỎ NHỎ */}
                    {isOutOfStock && (
                        <div style={{ color: "#dc2626", fontSize: "0.7rem", fontWeight: 500, marginBottom: 12 }}>
                            ⚠️ Sản phẩm này hiện đã hết hàng!
                        </div>
                    )}

                    {/* TĂNG GIẢM SỐ LƯỢNG DƯỚI ẢNH */}
                    <div className="qty-control" style={{ marginBottom: 15 }}>
                        <button type="button" disabled={soluong <= 1 || submitting || isOutOfStock} onClick={() => setSoluong(x => Math.max(1, x - 1))}>−</button>
                        <input type="number" value={soluong} onChange={setsl} min={1} disabled={submitting || isOutOfStock} />
                        <button type="button" disabled={submitting || isOutOfStock} onClick={() => setSoluong(x => x + 1)}>+</button>
                    </div>

                    {/* CÁC NÚT BẤM DƯỚI ẢNH */}
                    <div className="book-detail-actions" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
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

                {/* CỘT BÊN PHẢI: THÔNG TIN CƠ BẢN -> THÔNG TIN CHI TIẾT -> MÔ TẢ */}
                <div style={{ flex: 1, minWidth: 0 }}>

                    {/* 1. THÔNG TIN CƠ BẢN CỦA SÁCH */}
                    <div className="book-detail-info" style={{ marginBottom: 30 }}>
                        <h1>{book.title}</h1>
                        <div className="book-detail-meta">
                            <p>Thể loại: {book.categoryName || "—"}</p>
                            <p>Tác giả: {book.authorName || "—"}</p>
                            <p>Đã bán: {book.sold ?? 0} cuốn</p>
                        </div>

                        {/* BỔ SUNG: HIỂN THỊ THANH FLASH SALE ĐẾM NGƯỢC NẾU LÀ FLASH SALE */}
                        {book.discountPercent > 0 && (book.isFlashSale || book.promotionType === "FLASH_SALE") && book.promotionEndDate && (
                            <FlashSaleBanner endDate={book.promotionEndDate} soldCount={book.sold} />
                        )}

                        {/* HIỂN THỊ GIÁ CẬP NHẬT (SỬ DỤNG CLASS TỪ USER.CSS) */}
                        <div className="book-detail-price">
                            {book.discountPercent > 0 ? (
                                <>
                                    <span className="price-current">
                                        {formatCurrency(book.currentPrice || book.price)}
                                    </span>
                                    <span className="price-original">
                                        {formatCurrency(book.originalPrice)}
                                    </span>
                                    <span className="discount-badge">
                                        -{book.discountPercent}%
                                    </span>
                                </>) :
                                (
                                <span className="price-normal">
                                    {formatCurrency(book.originalPrice || book.price)}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* 2. THÔNG TIN CHI TIẾT (BỔ SUNG CÁC TRƯỜNG MỚI) */}
                    <section className="reviews-section" style={{ marginTop: 0, paddingBottom: 24, borderTop: "1px solid #e5e7eb", paddingTop: 20 }}>
                        <h2 className="section-title">Thông tin chi tiết</h2>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                            <tbody>
                            <DetailRow label="Thể loại" value={book.categoryName} />
                            <DetailRow label="Tác giả" value={book.authorName} />
                            <DetailRow label="Người dịch" value={book.translator} />
                            <DetailRow label="Nhà xuất bản" value={book.publisherName} />
                            <DetailRow label="Năm xuất bản" value={book.publishYear} />
                            <DetailRow label="Ngôn ngữ" value={book.language} />
                            <DetailRow label="Hình thức bìa" value={book.coverType} />
                            <DetailRow label="Số trang" value={book.pageCount} />
                            <DetailRow label="Trọng lượng (gr)" value={book.weight} />
                            <DetailRow label="Kích thước bao bì" value={book.dimension} />
                            <DetailRow label="Mã ISBN" value={book.isbn} />
                            </tbody>
                        </table>
                    </section>

                    {/* 3. MÔ TẢ SẢN PHẨM */}
                    <section className="reviews-section" style={{ marginTop: 24, paddingTop: 24, borderTop: "1px solid #e5e7eb" }}>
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

                </div>

            </div>

            {/* ĐÁNH GIÁ SÁCH (GIỮ NGUYÊN) */}
            <Review id={book.id} />
        </div>
    );
}

// Component phụ render các dòng thông tin chi tiết
function DetailRow({ label, value }) {
    if (value === null || value === undefined || value === "") return null;
    return (
        <tr style={{ borderBottom: "1px solid #f3f4f6" }}>
            <td style={{ padding: "8px 0", color: "#6b7280", width: "30%", fontWeight: "normal" }}>{label}</td>
            <td style={{ padding: "8px 0", color: "inherit", fontWeight: "normal" }}>{value}</td>
        </tr>
    );
}

export default BookDetailPage;