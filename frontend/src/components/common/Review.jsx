import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api";

function Review({ id }) {
    const [reviewData, setReviewData] = useState({
        averageRating: 0,
        totalReviews: 0,
        reviews: []
    });
    const [loading, setLoading] = useState(true);

    // State form đánh giá mới
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const { showToast } = useToast();

    // LẤY DỮ LIỆU ĐÁNH GIÁ TỪ BACKEND
    const getReview = async () => {
        if (!id) return;
        try {
            setLoading(true);
            const res = await apiRequest(`/reviews/${id}`);
            const data = res?.result ?? res;

            setReviewData({
                averageRating: data?.averageRating ?? 0,
                totalReviews: data?.totalReviews ?? 0,
                reviews: data?.reviews || []
            });
        } catch (error) {
            console.error("Error fetching reviews", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getReview();
    }, [id]);

    // VẼ BIỂU TƯỢNG NGÔI SAO TỐI ƯU GIAO DIỆN
    const renderStars = (starCount, size = "1rem") => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <span
                    key={i}
                    style={{
                        color: i <= starCount ? "#d97706" : "#e5e7eb",
                        fontSize: size,
                        marginRight: "2px",
                        lineHeight: 1
                    }}
                >
                    ★
                </span>
            );
        }
        return stars;
    };

    // FORMAT THỜI GIAN CHUẨN
    const formatDateTime = (dateString) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        return date.toLocaleString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });
    };

    // XỬ LÝ GỬI ĐÁNH GIÁ MỚI
    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!comment.trim()) {
            showToast("Vui lòng nhập nội dung nhận xét!", "error");
            return;
        }

        try {
            setSubmitting(true);
            await apiRequest("/reviews", {
                method: "POST",
                body: JSON.stringify({
                    bookId: Number(id),
                    rating: Number(rating),
                    comment: comment.trim()
                })
            });

            showToast("Đã gửi đánh giá thành công!");
            setComment("");
            setRating(5);
            getReview();
        } catch (err) {
            console.error("Lỗi khi gửi đánh giá:", err);
            showToast(err.message || "Bạn đã đánh giá cuốn sách này rồi!", "error");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <p className="loading-state" style={{ fontFamily: "inherit" }}>Đang tải nhận xét...</p>;

    return (
        <section
            className="reviews-section"
            style={{
                marginTop: 48,
                paddingTop: 32,
                borderTop: "1px solid #e5e7eb",
                fontFamily: "inherit",
                color: "#1f2937"
            }}
        >
            <h2 className="section-title" style={{ fontSize: "1.35rem", fontWeight: 600, marginBottom: 24, color: "#111827" }}>
                Đánh giá từ độc giả
            </h2>

            {/* THỐNG KÊ TỔNG QUAN SAO */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 24,
                    padding: "20px 24px",
                    backgroundColor: "#fafaf9",
                    border: "1px solid #f3f4f6",
                    borderRadius: 12,
                    marginBottom: 32
                }}
            >
                <div style={{ textAlign: "center", minWidth: 100 }}>
                    <div style={{ fontSize: "2.5rem", fontWeight: 700, color: "#b45309", lineHeight: 1 }}>
                        {reviewData.averageRating.toFixed(1)}
                    </div>
                    <div style={{ margin: "6px 0 2px 0" }}>
                        {renderStars(Math.round(reviewData.averageRating), "1.1rem")}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
                        ({reviewData.totalReviews} đánh giá)
                    </div>
                </div>

                <div style={{ flex: 1, borderLeft: "1px solid #e5e7eb", paddingLeft: 24 }}>
                    <p style={{ margin: 0, fontSize: "0.925rem", color: "#4b5563", lineHeight: 1.5 }}>
                        Cảm nhận và nhận xét thực tế từ độc giả đã sở hữu cuốn sách này.
                    </p>
                </div>
            </div>

            {/* FORM VIẾT ĐÁNH GIÁ MỚI */}
            <div
                style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e5e7eb",
                    borderRadius: 12,
                    padding: 24,
                    marginBottom: 36,
                    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02)"
                }}
            >
                <h3 style={{ fontSize: "1.05rem", fontWeight: 600, marginBottom: 16, color: "#111827" }}>
                    Viết nhận xét của bạn
                </h3>

                <form onSubmit={handleSubmitReview}>
                    {/* CHỌN SAO TƯƠNG TÁC */}
                    <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
                        <span style={{ fontSize: "0.875rem", fontWeight: 500, color: "#374151" }}>Đánh giá của bạn:</span>
                        <div style={{ display: "flex", gap: 4, cursor: "pointer" }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                    key={star}
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    style={{
                                        fontSize: "1.4rem",
                                        color: star <= (hoverRating || rating) ? "#d97706" : "#d1d5db",
                                        transition: "color 0.15s ease",
                                        lineHeight: 1
                                    }}
                                >
                                    ★
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* TEXTAREA NHẬP NHẬN XÉT */}
                    <div style={{ marginBottom: 16 }}>
                        <textarea
                            rows="3"
                            placeholder="Chia sẻ cảm nhận chi tiết của bạn về nội dung, chất lượng in ấn..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            required
                            style={{
                                width: "100%",
                                padding: "12px 14px",
                                borderRadius: 8,
                                border: "1px solid #d1d5db",
                                fontSize: "0.9rem",
                                fontFamily: "inherit",
                                resize: "vertical",
                                outline: "none",
                                transition: "border-color 0.2s",
                                boxSizing: "border-box"
                            }}
                            onFocus={(e) => (e.target.style.borderColor = "#b45309")}
                            onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        style={{
                            backgroundColor: "#b45309",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: 8,
                            padding: "10px 24px",
                            fontSize: "0.875rem",
                            fontWeight: 500,
                            fontFamily: "inherit",
                            cursor: submitting ? "not-allowed" : "pointer",
                            opacity: submitting ? 0.7 : 1,
                            transition: "background-color 0.2s"
                        }}
                    >
                        {submitting ? "Đang gửi..." : "Gửi nhận xét"}
                    </button>
                </form>
            </div>

            {/* DANH SÁCH REVIEW DẠNG CARDS SANG TRỌNG */}
            {reviewData.reviews.length === 0 ? (
                <div
                    style={{
                        textAlign: "center",
                        padding: "32px 0",
                        color: "#6b7280",
                        fontSize: "0.9rem",
                        fontStyle: "italic"
                    }}
                >
                    Chưa có nhận xét nào cho cuốn sách này. Hãy là người đầu tiên trải nghiệm!
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {reviewData.reviews.map((item) => {
                        const avatarChar = (item.username || "U").charAt(0).toUpperCase();

                        return (
                            <div
                                key={item.id}
                                style={{
                                    backgroundColor: "#ffffff",
                                    border: "1px solid #e5e7eb",
                                    borderRadius: 10,
                                    padding: "18px 20px",
                                    boxShadow: "0 1px 2px rgba(0, 0, 0, 0.01)"
                                }}
                            >
                                {/* HEADER REVIEW: AVATAR + USERNAME + DATE */}
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                        {/* AVATAR TRÒN */}
                                        <div
                                            style={{
                                                width: 32,
                                                height: 32,
                                                borderRadius: "50%",
                                                backgroundColor: "#f3f4f6",
                                                color: "#374151",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: 600,
                                                fontSize: "0.85rem",
                                                border: "1px solid #e5e7eb"
                                            }}
                                        >
                                            {avatarChar}
                                        </div>
                                        <span style={{ fontWeight: 600, fontSize: "0.925rem", color: "#111827" }}>
                                            {item.username || "Độc giả"}
                                        </span>
                                    </div>

                                    <span style={{ fontSize: "0.775rem", color: "#9ca3af" }}>
                                        {formatDateTime(item.createdAt)}
                                    </span>
                                </div>

                                {/* SỐ SAO */}
                                <div style={{ marginBottom: 10 }}>
                                    {renderStars(item.rating, "0.9rem")}
                                </div>

                                {/* NỘI DUNG COMMENTS */}
                                <p
                                    style={{
                                        margin: 0,
                                        color: "#374151",
                                        fontSize: "0.9rem",
                                        lineHeight: 1.55,
                                        wordBreak: "break-word"
                                    }}
                                >
                                    {item.comment}
                                </p>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default Review;