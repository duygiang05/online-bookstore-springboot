import { useState } from "react";
import { useNavigate } from "react-router-dom";

function SearchBook() {
    const [keyword, setKeyword] = useState("");
    const navigate = useNavigate();

    function chuyenhuong(e) {
        e.preventDefault();
        if (!keyword.trim()) return;

        navigate(`/search?keyword=${encodeURIComponent(keyword.trim())}&page=0&size=10`);
    }

    return (
        <form
            onSubmit={chuyenhuong}
            style={{
                display: "flex",
                alignItems: "center",
                width: "100%",
                maxWidth: 420,
                margin: "0 auto"
            }}
        >
            <div style={{ display: "flex", width: "100%", position: "relative", alignItems: "center" }}>
                <input
                    type="text"
                    className="form-input"
                    placeholder="Tìm sách theo tên, tác giả..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.currentTarget.value)}
                    style={{
                        width: "100%",
                        padding: "6px 40px 6px 14px", // Để dành chỗ bên phải cho nút kính lúp
                        fontSize: "0.85rem",
                        height: "36px",
                        borderRadius: "20px" // Bo tròn thanh thoát
                    }}
                />
                <button
                    type="submit"
                    className="btn btn-primary"
                    title="Tìm kiếm"
                    style={{
                        position: "absolute",
                        right: "3px",
                        height: "30px",
                        width: "34px",
                        padding: 0,
                        fontSize: "0.85rem",
                        borderRadius: "16px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}
                >
                    🔍
                </button>
            </div>
        </form>
    );
}

export default SearchBook;