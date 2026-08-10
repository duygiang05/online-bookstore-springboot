import { useEffect, useState } from "react";
import BookCard from "../../components/common/BookCard.jsx";
import { apiRequest } from "../../services/api.js";
import { useToast } from "../../context/ToastContext";

function FavoritePage() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const { showToast } = useToast();

    useEffect(() => {
        const getBooks = async () => {
            try {
                setLoading(true);
                const data = await apiRequest("/favorite");
                setBooks(data || []);
            } catch (err) {
                console.error("Error fetching favorites", err);
            } finally {
                setLoading(false);
            }
        };
        getBooks();
    }, []);

    const deleteBook = async (favoriteId) => {
        try {
            await apiRequest(`/favorite/delete?id=${favoriteId}`, {
                method: "DELETE"
            });
            setBooks(prevBooks => prevBooks.filter(item => item.id !== favoriteId));
            showToast("Đã xóa khỏi danh sách yêu thích");
        } catch (err) {
            console.error("Failed to delete favorite item", err);
            showToast("Xóa thất bại!", "error");
        }
    };

    if (loading) return <div className="loading-state">Đang tải danh sách yêu thích...</div>;

    return (
        <div className="page-container">
            <h1 className="page-title">Sách yêu thích</h1>
            <p className="page-subtitle">Danh sách sách bạn đã lưu</p>

            {books.length === 0 ? (
                <div className="empty-state">Danh sách yêu thích của bạn trống.</div>
            ) : (
                <div className="book-grid">
                    {books.map(item => (
                        <div key={item.id} style={{ position: "relative" }}>
                            {/* Nút xóa góc trên gọn gàng */}
                            <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                style={{
                                    position: "absolute",
                                    top: "8px",
                                    right: "8px",
                                    zIndex: 2,
                                    borderRadius: "50%",
                                    width: "28px",
                                    height: "28px",
                                    padding: 0,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center"
                                }}
                                title="Bỏ yêu thích"
                                onClick={() => deleteBook(item.id)}
                            >
                                ✕
                            </button>

                            {/* BookCard hiển thị thông tin sách */}
                            <BookCard book={item.response} label={"favor"} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default FavoritePage;