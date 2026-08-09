import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import BookCard from "../../components/common/BookCard.jsx";
import SearchBook from "../../components/common/SearchBook.jsx";
import { apiRequest } from "../../services/api.js";

function SearchResultPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    // 1. ĐỌC THAM SỐ TỪ URL
    const keyword = searchParams.get("keyword") || "";
    const authorId = searchParams.get("authorId") || "";
    const categoryId = searchParams.get("categoryId") || "";
    const publisherId = searchParams.get("publisherId") || "";
    const minPrice = searchParams.get("minPrice") || "";
    const maxPrice = searchParams.get("maxPrice") || "";
    const sortBy = searchParams.get("sortBy") || "id";
    const sortDirection = searchParams.get("sortDirection") || "desc";
    const currentPage = parseInt(searchParams.get("page") || "0", 10);
    const size = searchParams.get("size") || "10";

    const PRICE_RANGES = [
        { label: "0đ - 150.000đ", min: 0, max: 150000 },
        { label: "150.000đ - 300.000đ", min: 150000, max: 300000 },
        { label: "300.000đ - 500.000đ", min: 300000, max: 500000 },
        { label: "500.000đ trở lên", min: 500000, max: "" },
    ];

    // 2. LOCAL STATE BỘ LỌC
    const [filterState, setFilterState] = useState({
        keyword,
        authorId,
        categoryId,
        publisherId,
        minPrice,
        maxPrice,
        sortBy,
        sortDirection,
    });

    const [books, setBooks] = useState({});
    const [categories, setCategories] = useState([]);
    const [authors, setAuthors] = useState([]);
    const [publishers, setPublishers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setFilterState({
            keyword,
            authorId,
            categoryId,
            publisherId,
            minPrice,
            maxPrice,
            sortBy,
            sortDirection,
        });
    }, [keyword, authorId, categoryId, publisherId, minPrice, maxPrice, sortBy, sortDirection]);

    // Fetch Danh mục, Tác giả & Nhà xuất bản
    useEffect(() => {
        const fetchDropdowns = async () => {
            try {
                const [catRes, authorRes, publisherRes] = await Promise.all([
                    apiRequest("/categories"),
                    apiRequest("/authors"),
                    apiRequest("/publishers"),
                ]);
                const rawCat = Array.isArray(catRes) ? catRes : (catRes?.result ?? []);
                const rawAuthor = Array.isArray(authorRes) ? authorRes : (authorRes?.result ?? []);
                const rawPublisher = Array.isArray(publisherRes) ? publisherRes : (publisherRes?.result ?? []);

                setCategories(rawCat.map(c => ({ id: c.id, name: c.name || "Không tên" })));
                setAuthors(rawAuthor.map(a => ({ id: a.id, name: a.name || "Không tên" })));
                setPublishers(rawPublisher.map(p => ({ id: p.id, name: p.name || "Không tên" })));
            } catch (err) {
                console.error("Error fetching filter dropdowns:", err);
            }
        };
        fetchDropdowns();
    }, []);

    // Fetch Danh sách sách
    useEffect(() => {
        const getBooks = async () => {
            try {
                setLoading(true);

                const params = new URLSearchParams();
                if (keyword) params.append("keyword", keyword);
                if (authorId) params.append("authorId", authorId);
                if (categoryId) params.append("categoryId", categoryId);
                if (publisherId) params.append("publisherId", publisherId);
                if (minPrice) params.append("minPrice", minPrice);
                if (maxPrice) params.append("maxPrice", maxPrice);
                if (sortBy) params.append("sortBy", sortBy);
                if (sortDirection) params.append("sortDirection", sortDirection);
                params.append("page", currentPage.toString());
                params.append("size", size);

                const data = await apiRequest(`/books/search?${params.toString()}`);
                setBooks(data?.result ?? data ?? {});
            } catch (err) {
                console.error("Error searching books:", err);
            } finally {
                setLoading(false);
            }
        };

        getBooks();
    }, [keyword, authorId, categoryId, publisherId, minPrice, maxPrice, sortBy, sortDirection, currentPage, size]);

    // Hàm cập nhật URL
    const updateUrlParams = (newFilterObj) => {
        const params = {};
        const merged = { ...filterState, ...newFilterObj };

        if (merged.keyword.trim()) params.keyword = merged.keyword.trim();
        if (merged.authorId) params.authorId = merged.authorId;
        if (merged.categoryId) params.categoryId = merged.categoryId;
        if (merged.publisherId) params.publisherId = merged.publisherId;
        if (merged.minPrice !== "") params.minPrice = merged.minPrice;
        if (merged.maxPrice !== "") params.maxPrice = merged.maxPrice;
        if (merged.sortBy) params.sortBy = merged.sortBy;
        if (merged.sortDirection) params.sortDirection = merged.sortDirection;

        params.page = "0";
        params.size = size;

        setSearchParams(params);
    };

    const handleSelectCategory = (catId) => {
        const targetId = String(filterState.categoryId) === String(catId) ? "" : String(catId);
        setFilterState(prev => ({ ...prev, categoryId: targetId }));
        updateUrlParams({ categoryId: targetId });
    };

    const handleSelectPriceRange = (range) => {
        const isCurrentSelected = String(filterState.minPrice) === String(range.min) && String(filterState.maxPrice) === String(range.max);
        const newMin = isCurrentSelected ? "" : range.min;
        const newMax = isCurrentSelected ? "" : range.max;

        setFilterState(prev => ({ ...prev, minPrice: newMin, maxPrice: newMax }));
        updateUrlParams({ minPrice: newMin, maxPrice: newMax });
    };

    // LOGIC SẮP XẾP ĐÃ SỬA CHUẨN VỚI BACKEND ENTITY
    const handleSortChange = (e) => {
        const val = e.target.value;
        let newSortBy = "id";
        let newSortDirection = "desc";

        switch (val) {
            case "originalPrice_asc":
                newSortBy = "originalPrice";
                newSortDirection = "asc";
                break;
            case "originalPrice_desc":
                newSortBy = "originalPrice";
                newSortDirection = "desc";
                break;
            case "title_asc":
                newSortBy = "title";
                newSortDirection = "asc";
                break;
            case "stock_desc":
                newSortBy = "stock"; // Sửa 'quantity' thành 'stock'
                newSortDirection = "desc";
                break;
            default:
                newSortBy = "id";
                newSortDirection = "desc";
                break;
        }

        setFilterState(prev => ({ ...prev, sortBy: newSortBy, sortDirection: newSortDirection }));
        updateUrlParams({ sortBy: newSortBy, sortDirection: newSortDirection });
    };

    const handleResetFilter = () => {
        setFilterState({
            keyword: "",
            authorId: "",
            categoryId: "",
            publisherId: "",
            minPrice: "",
            maxPrice: "",
            sortBy: "id",
            sortDirection: "desc",
        });
        setSearchParams({});
    };

    const setPage = (newPage) => {
        const currentParams = Object.fromEntries([...searchParams]);
        setSearchParams({ ...currentParams, page: newPage.toString() });
    };

    return (
        <div className="page-container">
            {/* THANH TÌM KIẾM ĐÃ ĐƯỢC THU GỌN HỢP LÝ */}
            <SearchBook />

            <div style={{ display: "grid", gridTemplateColumns: "230px 1fr", gap: 20, alignItems: "start", marginTop: 16 }}>

                {/* CỘT TRÁI: BỘ LỌC CỐ ĐỊNH */}
                <aside style={{ background: "#fff", padding: "14px 16px", borderRadius: 8, border: "1px solid #e5e7eb" }}>
                    <h3 style={{ margin: "0 0 14px 0", fontSize: "0.9rem", fontWeight: 700, textTransform: "uppercase", borderBottom: "1px solid #f3f4f6", paddingBottom: 8 }}>
                        LỌC THEO
                    </h3>

                    {/* Lọc Thể loại */}
                    <div style={{ marginBottom: 18 }}>
                        <h4 style={{ margin: "0 0 8px 0", fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase" }}>Thể loại</h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 160, overflowY: "auto" }}>
                            {categories.map(c => {
                                const isChecked = String(filterState.categoryId) === String(c.id);
                                return (
                                    <label key={c.id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.825rem", cursor: "pointer", fontWeight: isChecked ? 600 : 400 }}>
                                        <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={() => handleSelectCategory(c.id)}
                                        />
                                        <span>{c.name}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* Lọc Tác giả */}
                    <div style={{ marginBottom: 18 }}>
                        <h4 style={{ margin: "0 0 8px 0", fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase" }}>Tác giả</h4>
                        <select
                            className="form-input"
                            value={filterState.authorId}
                            onChange={(e) => {
                                const val = e.target.value;
                                setFilterState(prev => ({ ...prev, authorId: val }));
                                updateUrlParams({ authorId: val });
                            }}
                            style={{ fontSize: "0.8rem", padding: "4px 8px" }}
                        >
                            <option value="">-- Tất cả tác giả --</option>
                            {authors.map(a => (
                                <option key={a.id} value={a.id}>{a.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Lọc Nhà xuất bản */}
                    <div style={{ marginBottom: 18 }}>
                        <h4 style={{ margin: "0 0 8px 0", fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase" }}>Nhà xuất bản</h4>
                        <select
                            className="form-input"
                            value={filterState.publisherId}
                            onChange={(e) => {
                                const val = e.target.value;
                                setFilterState(prev => ({ ...prev, publisherId: val }));
                                updateUrlParams({ publisherId: val });
                            }}
                            style={{ fontSize: "0.8rem", padding: "4px 8px" }}
                        >
                            <option value="">-- Tất cả NXB --</option>
                            {publishers.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Lọc Giá */}
                    <div style={{ marginBottom: 18 }}>
                        <h4 style={{ margin: "0 0 8px 0", fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase" }}>Giá</h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            {PRICE_RANGES.map((r, idx) => {
                                const isChecked = String(filterState.minPrice) === String(r.min) && String(filterState.maxPrice) === String(r.max);
                                return (
                                    <label key={idx} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.825rem", cursor: "pointer", fontWeight: isChecked ? 600 : 400 }}>
                                        <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={() => handleSelectPriceRange(r)}
                                        />
                                        <span>{r.label}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* Tùy chọn khoảng giá */}
                    <div style={{ marginBottom: 14 }}>
                        <h5 style={{ margin: "0 0 6px 0", fontSize: "0.75rem", opacity: 0.7, fontWeight: 500 }}>Khoảng giá khác:</h5>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 8 }}>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="Từ đ"
                                value={filterState.minPrice}
                                onChange={(e) => setFilterState(prev => ({ ...prev, minPrice: e.target.value }))}
                                style={{ fontSize: "0.775rem", padding: "4px 6px" }}
                            />
                            <input
                                type="number"
                                className="form-input"
                                placeholder="Đến đ"
                                value={filterState.maxPrice}
                                onChange={(e) => setFilterState(prev => ({ ...prev, maxPrice: e.target.value }))}
                                style={{ fontSize: "0.775rem", padding: "4px 6px" }}
                            />
                        </div>
                        <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => updateUrlParams({ minPrice: filterState.minPrice, maxPrice: filterState.maxPrice })}
                            style={{ width: "100%", fontSize: "0.75rem", padding: "3px 0" }}
                        >
                            Áp dụng giá
                        </button>
                    </div>

                    <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={handleResetFilter}
                        style={{ width: "100%", fontSize: "0.75rem", opacity: 0.7 }}
                    >
                        Xóa tất cả bộ lọc
                    </button>
                </aside>

                {/* CỘT PHẢI: KẾT QUẢ TÌM KIẾM */}
                <main>
                    {/* HÀNG TRÊN: TIÊU ĐỀ KẾT QUẢ & DROPDOWN SẮP XẾP */}
                    <div style={{ background: "#fff", padding: "12px 16px", borderRadius: 8, border: "1px solid #e5e7eb", marginBottom: 16 }}>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 8 }}>
                            <h2 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 600 }}>
                                KẾT QUẢ TÌM KIẾM: <span style={{ fontWeight: 700 }}>{keyword ? `“${keyword}”` : "Tất cả sản phẩm"}</span>
                                <span style={{ fontSize: "0.825rem", opacity: 0.6, fontWeight: 400, marginLeft: 6 }}>
                                    ({books.totalElements || 0} kết quả)
                                </span>
                            </h2>

                            {/* DROPDOWN SẮP XẾP ĐÃ SỬA GIÁ TRỊ VALUE KHỚP VỚI ENTITY */}
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <label style={{ fontSize: "0.8rem", opacity: 0.8, whiteSpace: "nowrap" }}>Sắp xếp theo:</label>
                                <select
                                    className="form-input"
                                    value={`${filterState.sortBy}_${filterState.sortDirection}`}
                                    onChange={handleSortChange}
                                    style={{ width: "auto", fontSize: "0.8rem", padding: "4px 8px" }}
                                >
                                    <option value="id_desc">Mới nhất / Mặc định</option>
                                    <option value="originalPrice_asc">Giá bán: Thấp đến Cao</option>
                                    <option value="originalPrice_desc">Giá bán: Cao đến Thấp</option>
                                    <option value="title_asc">Tên sách (A-Z)</option>
                                    <option value="stock_desc">Số lượng tồn kho</option>
                                </select>
                            </div>
                        </div>

                        {/* Tag lọc thể loại (nút nhỏ gọn phía dưới tiêu đề) */}
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", paddingTop: 8, borderTop: "1px dashed #f3f4f6" }}>
                            {categories.map(c => {
                                const isActive = String(filterState.categoryId) === String(c.id);
                                return (
                                    <button
                                        key={c.id}
                                        type="button"
                                        className={isActive ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"}
                                        onClick={() => handleSelectCategory(c.id)}
                                        style={{
                                            padding: "2px 8px",
                                            borderRadius: 12,
                                            fontSize: "0.75rem",
                                        }}
                                    >
                                        {c.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* DANH SÁCH SÁCH */}
                    {loading ? (
                        <div className="loading-state">Đang tải danh sách sách...</div>
                    ) : !books.content || books.content.length === 0 ? (
                        <div className="empty-state">
                            Không tìm thấy cuốn sách nào phù hợp với điều kiện tìm kiếm.
                        </div>
                    ) : (
                        <>
                            <div className="book-grid">
                                {books.content.map(book => (
                                    <BookCard book={book} key={book.id} label={"home"} />
                                ))}
                            </div>

                            {/* Phân trang */}
                            <div className="pagination" style={{ marginTop: 24 }}>
                                <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    disabled={currentPage === 0}
                                    onClick={() => setPage(currentPage - 1)}
                                >
                                    Trang trước
                                </button>
                                <span>{(books.number || 0) + 1} / {books.totalPages || 1}</span>
                                <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    disabled={currentPage >= (books.totalPages || 1) - 1}
                                    onClick={() => setPage(currentPage + 1)}
                                >
                                    Trang sau
                                </button>
                            </div>
                        </>
                    )}
                </main>

            </div>
        </div>
    );
}

export default SearchResultPage;