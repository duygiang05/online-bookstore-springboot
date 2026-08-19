import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api.js';
import { formatCurrency } from '../../utils/format.js';
import './LoyaltyPage.css';

export default function LoyaltyPage() {
    const [loyaltyData, setLoyaltyData] = useState(null);
    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Quản lý trạng thái Modal
    const [showVoucherListModal, setShowVoucherListModal] = useState(false);
    const [selectedVoucher, setSelectedVoucher] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setLoading(true);
                // 1. Tải thông tin Loyalty & Hạng
                const loyaltyRes = await apiRequest("/loyalty");
                const lData = loyaltyRes?.result ?? loyaltyRes;
                setLoyaltyData(lData);

                // 2. Tải danh sách Voucher
                const voucherRes = await apiRequest("/vouchers");
                const vData = voucherRes?.result ?? voucherRes;
                setVouchers(Array.isArray(vData) ? vData : []);

                setError(null);
            } catch (err) {
                console.error("Lỗi khi tải dữ liệu:", err);
                setError(err.message || "Không thể tải thông tin.");
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    // Gọi API lấy chi tiết 1 Voucher khi click
    const handleOpenVoucherDetail = async (voucherId) => {
        try {
            setLoadingDetail(true);
            const res = await apiRequest(`/vouchers/${voucherId}`);
            const data = res?.result ?? res;
            setSelectedVoucher(data);
        } catch (err) {
            console.error("Lỗi khi tải chi tiết voucher:", err);
            alert("Không thể tải chi tiết voucher!");
        } finally {
            setLoadingDetail(false);
        }
    };

    // Format ngày giờ: YYYY-MM-DD -> DD/MM/YYYY
    const formatDate = (dateString) => {
        if (!dateString) return "Không giới hạn";
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN');
    };

    const getRankStyle = (tier) => {
        switch (tier) {
            case 'Hạng Kim Cương':
                return { badgeClass: 'diamond', themeClass: 'diamond-theme', icon: '💎' };
            case 'Hạng Vàng':
                return { badgeClass: 'gold', themeClass: 'gold-theme', icon: '👑' };
            default:
                return { badgeClass: 'silver', themeClass: 'silver-theme', icon: '🥈' };
        }
    };

    if (loading) return <div className="loading-state">Đang tải thông tin ưu đãi...</div>;
    if (error) return <div className="error-message">{error}</div>;
    if (!loyaltyData) return null;

    const {
        currentTier,
        nextTier,
        currentSpent,
        targetSpent,
        neededSpent,
        progressPercent,
        gPoints,
        periodEndDate,
        statusNote
    } = loyaltyData;

    const rankStyle = getRankStyle(currentTier);

    return (
        <div className="loyalty-container">
            <div>
                <h2 style={{ margin: 0, fontSize: '20px', color: '#0f172a' }}>Ưu đãi & G-Points</h2>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>
                    Tích lũy điểm thưởng và tận hưởng các đặc quyền dành riêng cho bạn
                </p>
            </div>

            {/* 1. KHU VỰC THỐNG KÊ TIẾN TRÌNH HẠNG */}
            <div className={`loyalty-progress-card ${rankStyle.themeClass}`}>
                <div className="loyalty-user-badge">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '28px' }}>{rankStyle.icon}</span>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '16px', color: '#1e293b' }}>
                                {nextTier ? `Tiến trình: ${nextTier}` : 'Bạn đã duy trì hạng Kim Cương tối đa!'}
                            </h3>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>
                                Hạn xét hạng đợt này: <strong>{periodEndDate}</strong> (6 tháng/lần)
                            </span>
                        </div>
                    </div>
                    <span className={`badge-rank ${rankStyle.badgeClass}`}>
                        {currentTier}
                    </span>
                </div>

                {/* PROGRESS BAR XÉT HẠNG */}
                <div className="progress-bar-wrapper">
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 'bold' }}>
                        <span style={{ color: '#b45309' }}>{progressPercent}% Hoàn thành đợt này</span>
                        <span style={{ color: '#64748b' }}>
                            {formatCurrency(currentSpent)} / {formatCurrency(targetSpent)}
                        </span>
                    </div>
                    <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                </div>

                <div style={{
                    backgroundColor: '#ffffff',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(0,0,0,0.08)',
                    fontSize: '13px',
                    color: '#475569'
                }}>
                    {neededSpent > 0 ? (
                        <span>
                            💡 Mua thêm <strong style={{ color: '#b45309', fontSize: '14px' }}>{formatCurrency(neededSpent)}</strong> {statusNote}
                        </span>
                    ) : (
                        <span>{statusNote}</span>
                    )}
                </div>
            </div>

            {/* 2. KHU VỰC THỐNG KÊ: G-POINTS & KHO VOUCHER CẠNH NHAU */}
            <div className="loyalty-stats-grid">
                {/* Ô G-Points */}
                <div className="stat-card">
                    <div className="stat-icon">🪙</div>
                    <div>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>G-Points tích lũy đợt này</span>
                        <h4 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>
                            {gPoints?.toLocaleString('vi-VN')} điểm
                        </h4>
                    </div>
                </div>

                {/* Ô Kho Voucher */}
                <div className="stat-card clickable-card" onClick={() => setShowVoucherListModal(true)}>
                    <div className="stat-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>🎟️</div>
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>Kho Voucher khả dụng</span>
                            <span style={{ fontSize: '11px', color: '#2563eb', fontWeight: 600 }}>Xem tất cả &gt;</span>
                        </div>
                        <h4 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>
                            {vouchers.length} Voucher
                        </h4>
                    </div>
                </div>
            </div>

            {/* 3. BẢNG SO SÁNH QUYỀN LỢI */}
            <div>
                <h3 style={{ fontSize: '16px', color: '#0f172a', marginBottom: '14px' }}>
                    Quyền lợi & Quy định đợt xét hạng (6 tháng)
                </h3>
                <div className="tiers-comparison-grid">
                    <div className={`tier-card ${currentTier === 'Hạng Bạc' ? 'active' : ''}`}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '20px' }}>🥈</span>
                            <h4 style={{ margin: 0, fontSize: '15px', color: '#1e293b' }}>Hạng Bạc</h4>
                        </div>
                        <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0 0' }}>Mặc định tài khoản mới</p>
                        <ul className="tier-benefit-list">
                            <li><span style={{ color: '#22c55e' }}>✓</span> Tích lũy 1% G-Points</li>
                            <li><span style={{ color: '#22c55e' }}>✓</span> Ưu đãi sinh nhật</li>
                        </ul>
                    </div>

                    <div className={`tier-card ${currentTier === 'Hạng Vàng' ? 'active' : ''}`}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '20px' }}>👑</span>
                            <h4 style={{ margin: 0, fontSize: '15px', color: '#1e293b' }}>Hạng Vàng</h4>
                        </div>
                        <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0 0' }}>
                            Thăng hạng: <strong>1.000.000 đ</strong><br/>
                            Giữ hạng: <strong>2.000.000 đ/đợt</strong>
                        </p>
                        <ul className="tier-benefit-list">
                            <li><span style={{ color: '#22c55e' }}>✓</span> Tích lũy 2% G-Points</li>
                            <li><span style={{ color: '#22c55e' }}>✓</span> Mã Freeship hàng tháng</li>
                        </ul>
                    </div>

                    <div className={`tier-card ${currentTier === 'Hạng Kim Cương' ? 'active' : ''}`}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '20px' }}>💎</span>
                            <h4 style={{ margin: 0, fontSize: '15px', color: '#1e293b' }}>Hạng Kim Cương</h4>
                        </div>
                        <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0 0' }}>
                            Thăng hạng: <strong>3.000.000 đ</strong><br/>
                            Giữ hạng: <strong>5.000.000 đ/đợt</strong>
                        </p>
                        <ul className="tier-benefit-list">
                            <li><span style={{ color: '#22c55e' }}>✓</span> Tích lũy 5% G-Points</li>
                            <li><span style={{ color: '#22c55e' }}>✓</span> Ưu tiên xử lý đơn & Hỗ trợ riêng</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* ========================================================= */}
            {/* MODAL 1: DANH SÁCH VOUCHER */}
            {/* ========================================================= */}
            {showVoucherListModal && (
                <div className="voucher-modal-overlay" onClick={() => setShowVoucherListModal(false)}>
                    <div className="voucher-modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="voucher-modal-header">
                            <div>
                                <h3 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>🎟️ Kho Voucher Ưu Đãi</h3>
                                <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                                    Chọn hoặc bấm vào voucher để xem chi tiết điều kiện
                                </p>
                            </div>
                            <button className="close-btn" onClick={() => setShowVoucherListModal(false)}>✕</button>
                        </div>

                        <div className="voucher-list-scroll">
                            {vouchers.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '30px 0', color: '#94a3b8' }}>
                                    Hiện chưa có voucher nào khả dụng
                                </div>
                            ) : (
                                vouchers.map((v) => {
                                    const limit = v.usageLimit || 100;
                                    const used = v.usedCount || 0;
                                    const usedPercent = Math.min(Math.round((used / limit) * 100), 100);

                                    // Phân biệt Freeship và Giảm đơn
                                    const isFreeship = v.category === 'SHIPPING_DISCOUNT' || v.voucherCategory === 'SHIPPING_DISCOUNT';

                                    return (
                                        <div
                                            key={v.id}
                                            className="voucher-item-card"
                                            onClick={() => handleOpenVoucherDetail(v.id)}
                                        >
                                            {/* Tag thể loại bên trái: Freeship = Xanh (#0284c7), Giảm giá = Cam (#ea580c) */}
                                            <div
                                                className="voucher-left-badge"
                                                style={{ backgroundColor: isFreeship ? '#0284c7' : '#ea580c' }}
                                            >
                                                {isFreeship ? 'FREESHIP' : 'GIẢM GIÁ'}
                                            </div>

                                            {/* Nội dung chính */}
                                            <div className="voucher-body">
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                    <h4 style={{ margin: 0, fontSize: '14px', color: '#0f172a' }}>{v.title}</h4>
                                                    <span
                                                        className="voucher-code-pill"
                                                        style={{
                                                            color: isFreeship ? '#0284c7' : '#ea580c',
                                                            borderColor: isFreeship ? '#bae6fd' : '#fed7aa',
                                                            backgroundColor: isFreeship ? '#f0f9ff' : '#fff7ed'
                                                        }}
                                                    >
                                                        {v.code}
                                                    </span>
                                                </div>

                                                <p style={{ margin: '4px 0 8px 0', fontSize: '12px', color: '#64748b', lineHeight: 1.4 }}>
                                                    {v.description}
                                                </p>

                                                {/* Hạn sử dụng */}
                                                <div style={{ fontSize: '11px', color: isFreeship ? '#0284c7' : '#ea580c', fontWeight: 500, marginBottom: '8px' }}>
                                                    ⏰ HSD: {formatDate(v.endDate)}
                                                </div>

                                                {/* Thanh đo lượt sử dụng */}
                                                <div className="voucher-usage-box">
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>
                                                        <span>Đã dùng: {usedPercent}%</span>
                                                        <span>{used}/{limit} lượt</span>
                                                    </div>
                                                    <div className="voucher-usage-track">
                                                        <div
                                                            className="voucher-usage-fill"
                                                            style={{
                                                                width: `${usedPercent}%`,
                                                                backgroundColor: usedPercent > 80 ? '#ef4444' : (isFreeship ? '#0284c7' : '#f59e0b')
                                                            }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ========================================================= */}
            {/* MODAL 2: CHI TIẾT 1 VOUCHER */}
            {/* ========================================================= */}
            {selectedVoucher && (
                <div className="voucher-modal-overlay detail-overlay" onClick={() => setSelectedVoucher(null)}>
                    <div className="voucher-modal-content detail-content" onClick={(e) => e.stopPropagation()}>
                        <div className="voucher-modal-header">
                            <h3 style={{ margin: 0, fontSize: '16px', color: '#0f172a' }}>Chi Tiết Voucher</h3>
                            <button className="close-btn" onClick={() => setSelectedVoucher(null)}>✕</button>
                        </div>

                        {loadingDetail ? (
                            <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải chi tiết...</div>
                        ) : (
                            <div className="voucher-detail-body">
                                <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                                    <div
                                        className="voucher-code-highlight"
                                        style={{
                                            color: (selectedVoucher.category === 'SHIPPING_DISCOUNT' || selectedVoucher.voucherCategory === 'SHIPPING_DISCOUNT') ? '#0369a1' : '#92400e',
                                            backgroundColor: (selectedVoucher.category === 'SHIPPING_DISCOUNT' || selectedVoucher.voucherCategory === 'SHIPPING_DISCOUNT') ? '#e0f2fe' : '#fef3c7',
                                            borderColor: (selectedVoucher.category === 'SHIPPING_DISCOUNT' || selectedVoucher.voucherCategory === 'SHIPPING_DISCOUNT') ? '#38bdf8' : '#f59e0b'
                                        }}
                                    >
                                        {selectedVoucher.code}
                                    </div>
                                    <h4 style={{ margin: '8px 0 4px 0', fontSize: '16px', color: '#0f172a' }}>{selectedVoucher.title}</h4>
                                    <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{selectedVoucher.description}</p>
                                </div>

                                <div className="detail-row">
                                    <span>Loại ưu đãi:</span>
                                    <strong>
                                        {(selectedVoucher.category === 'SHIPPING_DISCOUNT' || selectedVoucher.voucherCategory === 'SHIPPING_DISCOUNT')
                                            ? '🚚 Giảm phí vận chuyển'
                                            : '🏷️ Giảm giá tiền hàng'}
                                    </strong>
                                </div>

                                <div className="detail-row">
                                    <span>Mức giảm:</span>
                                    <strong style={{ color: '#dc2626' }}>
                                        {selectedVoucher.discountType === 'PERCENT'
                                            ? `Giảm ${selectedVoucher.discountValue}%`
                                            : `Giảm ${formatCurrency(selectedVoucher.discountValue)}`}
                                    </strong>
                                </div>

                                {selectedVoucher.maxDiscountAmount && (
                                    <div className="detail-row">
                                        <span>Giảm tối đa:</span>
                                        <strong>{formatCurrency(selectedVoucher.maxDiscountAmount)}</strong>
                                    </div>
                                )}

                                <div className="detail-row">
                                    <span>Đơn hàng tối thiểu:</span>
                                    <strong>{formatCurrency(selectedVoucher.minOrderAmount || 0)}</strong>
                                </div>

                                <div className="detail-row">
                                    <span>Thời gian hiệu lực:</span>
                                    <span>{formatDate(selectedVoucher.startDate)} - {formatDate(selectedVoucher.endDate)}</span>
                                </div>

                                <div className="detail-row">
                                    <span>Số lượt đã dùng:</span>
                                    <span>{selectedVoucher.usedCount || 0} / {selectedVoucher.usageLimit || 'Không giới hạn'}</span>
                                </div>

                                <button
                                    className="copy-voucher-btn"
                                    onClick={() => {
                                        navigator.clipboard.writeText(selectedVoucher.code);
                                        alert(`Đã sao chép mã ${selectedVoucher.code}`);
                                    }}
                                >
                                    Sao chép mã voucher
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}