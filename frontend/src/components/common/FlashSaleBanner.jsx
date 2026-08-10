import { useEffect, useState } from "react";

// STYLE CỐ ĐỊNH Ô SỐ ĐẾM NGƯỢC
const timeBoxStyle = {
    background: "#000000",
    color: "#ffffff",
    fontWeight: "700",
    fontSize: "0.75rem",
    padding: "2px 5px",
    borderRadius: "4px",
    minWidth: "22px",
    textAlign: "center",
    display: "inline-block",
    lineHeight: "1.2"
};

function FlashSaleBanner({ endDate, soldCount = 0 }) {
    const [timeLeft, setTimeLeft] = useState({ hours: "00", minutes: "00", seconds: "00" });
    const [isExpired, setIsExpired] = useState(false);

    useEffect(() => {
        if (!endDate) return;

        const calculateTimeLeft = () => {
            let targetTime;
            if (Array.isArray(endDate)) {
                targetTime = new Date(
                    endDate[0],
                    endDate[1] - 1,
                    endDate[2],
                    endDate[3] || 0,
                    endDate[4] || 0
                ).getTime();
            } else {
                targetTime = new Date(endDate).getTime();
            }

            const difference = targetTime - new Date().getTime();

            if (difference <= 0 || isNaN(difference)) {
                setIsExpired(true);
                return;
            }

            // Tính tổng số giờ chính xác (Không % 24 để giữ đúng số giờ nếu > 1 ngày)
            const totalHours = Math.floor(difference / (1000 * 60 * 60));
            const minutes = Math.floor((difference / (1000 * 60)) % 60);
            const seconds = Math.floor((difference / 1000) % 60);

            setTimeLeft({
                hours: String(totalHours).padStart(2, "0"),
                minutes: String(minutes).padStart(2, "0"),
                seconds: String(seconds).padStart(2, "0"),
            });
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(timer);
    }, [endDate]);

    if (isExpired || !endDate) return null;

    return (
        <div style={{
            background: "linear-gradient(90deg, #ff424e, #fd6e77)",
            borderRadius: "8px",
            padding: "8px 12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            margin: "14px 0 10px 0",
            boxShadow: "0 2px 8px rgba(255, 66, 78, 0.25)"
        }}>
            {/* LOGO FLA⚡H SALE + ĐỒNG HỒ */}
            <div style={{
                background: "#ffffff",
                borderRadius: "20px",
                padding: "3px 12px 3px 10px",
                display: "flex",
                alignItems: "center",
                gap: "8px"
            }}>
                {/* DẤU SẾT SVG ÉP SÁT KHÍT CHỮ A VÀ H */}
                <span style={{
                    color: "#ff424e",
                    fontWeight: "900",
                    fontStyle: "italic",
                    fontSize: "0.95rem",
                    letterSpacing: "0px",
                    display: "flex",
                    alignItems: "center"
                }}>
                    FLA
                    <svg
                        width="12"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="#f59e0b"
                        style={{
                            margin: "0 -1px 0 -2px",
                            transform: "skewX(-12deg) translateY(-0.5px)"
                        }}
                    >
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                    </svg>
                    H&nbsp;SALE
                </span>

                {/* ĐỒNG HỒ ĐẾM NGƯỢC */}
                <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
                    <span style={timeBoxStyle}>{timeLeft.hours}</span>
                    <span style={{ color: "#000", fontWeight: "bold", fontSize: "0.75rem" }}>:</span>
                    <span style={timeBoxStyle}>{timeLeft.minutes}</span>
                    <span style={{ color: "#000", fontWeight: "bold", fontSize: "0.75rem" }}>:</span>
                    <span style={timeBoxStyle}>{timeLeft.seconds}</span>
                </div>
            </div>

            {/* THANH TIẾN ĐỘ ĐÃ BÁN */}
            <div style={{
                position: "relative",
                width: "140px",
                height: "18px",
                background: "rgba(255, 255, 255, 0.35)",
                borderRadius: "10px",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <div style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${Math.min(100, Math.max(15, (soldCount / 50) * 100))}%`,
                    background: "rgba(255, 255, 255, 0.75)",
                    borderRadius: "10px"
                }} />
                <span style={{
                    position: "relative",
                    fontSize: "0.725rem",
                    color: "#d91c24",
                    fontWeight: "700",
                    zIndex: 1
                }}>
                    Đã bán {soldCount}
                </span>
            </div>
        </div>
    );
}

export default FlashSaleBanner;