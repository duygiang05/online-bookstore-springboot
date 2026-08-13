import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api.js';
import { formatCurrency } from '../../utils/format.js';
import './LoyaltyPage.css';

export default function LoyaltyPage() {
    const [loyaltyData, setLoyaltyData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchLoyaltyData = async () => {
            try {
                setLoading(true);
                const res = await apiRequest("/loyalty");
                const data = res?.result ?? res;
                setLoyaltyData(data);
                setError(null);
            } catch (err) {
                console.error("Lỗi khi tải dữ liệu ưu đãi:", err);
                setError(err.message || "Không thể tải thông tin ưu đãi.");
            } finally {
                setLoading(false);
            }
        };

        fetchLoyaltyData();
    }, []);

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

            {/* 1. KHU VỰC THỐNG KÊ VỚI THEME DYNAMIC ACCORDING TO RANK */}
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

                {/* PROGRESS BAR */}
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

                {/* BẢNG THÔNG BÁO FORMAT CHUẨN */}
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

            {/* 2. THỐNG KÊ G-POINTS */}
            <div className="loyalty-stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">🪙</div>
                    <div>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>G-Points tích lũy đợt này</span>
                        <h4 style={{ margin: 0, fontSize: '16px', color: '#0f172a' }}>
                            {gPoints?.toLocaleString('vi-VN')} điểm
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
        </div>
    );
}