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
        <div
            className="search-bar"
            style={{
                maxWidth: 520,
                margin: "0 auto 20px auto",
                width: "100%"
            }}
        >
            <form
                className="search-bar-form"
                onSubmit={chuyenhuong}
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    width: "100%"
                }}
            >
                <input
                    type="text"
                    className="form-input"
                    placeholder="Tìm sách theo tên, tác giả..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.currentTarget.value)}
                    style={{
                        flex: 1,
                        padding: "7px 14px",
                        fontSize: "0.875rem",
                        height: "38px"
                    }}
                />
                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{
                        whiteSpace: "nowrap",
                        padding: "0 18px",
                        height: "38px",
                        fontSize: "0.875rem",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}
                >
                    Tìm kiếm
                </button>
            </form>
        </div>
    );
}

export default SearchBook;