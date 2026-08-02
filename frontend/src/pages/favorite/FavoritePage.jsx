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
                setBooks(data);
            } catch (err) {
                console.error("Error fetching favorites", err);
            } finally {
                setLoading(false);
            }
        };
        getBooks();
    }, []);

    const deleteBook = async (id) => {
        try {
            await apiRequest(`/favorite/delete?id=${id}`, {
                method: "DELETE"
            });
            setBooks(prevBooks => prevBooks.filter(item => item.id !== id));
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
                    {books.map(book => (
                        <div key={book.id}>
                            <button type="button" className="btn btn-danger btn-sm" style={{ marginBottom: 8 }} onClick={() => deleteBook(book.id)}>Xóa</button>
                            <BookCard book={book.response} label={"favor"} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default FavoritePage;
