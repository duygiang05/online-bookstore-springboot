import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api";

function AddressManagement() {
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);

    // State quản lý Modal Thêm / Sửa
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // State lưu danh sách Tỉnh & Phường từ API Backend
    const [provinces, setProvinces] = useState([]);
    const [wards, setWards] = useState([]);
    const [loadingLocations, setLoadingLocations] = useState(false);

    // State quản lý Form Địa chỉ
    const [formData, setFormData] = useState({
        receiverName: "",
        phone: "",
        streetAddress: "",
        provinceCode: "",
        city: "",          // Tên Tỉnh/Thành
        wardCode: "",
        ward: "",          // Tên Phường/Xã
        isDefault: false
    });

    // State cho Custom Confirm Modal Xóa
    const [deleteTarget, setDeleteTarget] = useState(null);

    const { showToast } = useToast();

    // 1. TẢI DANH SÁCH ĐỊA CHỈ ĐÃ LƯU
    const fetchAddresses = async () => {
        try {
            setLoading(true);
            const res = await apiRequest("/user/addresses");
            const data = res?.result ?? res;
            setAddresses(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Fetch addresses error", err);
            showToast("Không thể tải sổ địa chỉ", "error");
        } finally {
            setLoading(false);
        }
    };

    // 2. TẢI DANH SÁCH TỈNH / THÀNH PHỐ KHI MỞ MODAL
    const fetchProvinces = async () => {
        try {
            const res = await apiRequest("/locations/provinces");
            const data = res?.result ?? res;
            setProvinces(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Fetch provinces error", err);
            showToast("Không thể tải danh sách Tỉnh/Thành", "error");
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, []);

    // 3. MỞ MODAL THÊM MỚI
    const handleOpenAddModal = () => {
        setFormData({
            receiverName: "",
            phone: "",
            streetAddress: "",
            provinceCode: "",
            city: "",
            wardCode: "",
            ward: "",
            isDefault: false
        });
        setWards([]);
        fetchProvinces();
        setIsModalOpen(true);
    };

    // 4. THAY ĐỔI TỈNH / THÀNH PHỐ -> TẢI DANH SÁCH PHƯỜNG / XÃ TRỰC TIẾP
    const handleProvinceChange = async (e) => {
        const pCode = e.target.value;
        const pName = e.target.options[e.target.selectedIndex].text;

        setFormData(prev => ({
            ...prev,
            provinceCode: pCode,
            city: pName,
            wardCode: "",
            ward: ""
        }));
        setWards([]);

        if (!pCode) return;

        try {
            setLoadingLocations(true);
            const res = await apiRequest(`/locations/provinces/${pCode}/wards`);
            const data = res?.result ?? res;
            setWards(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Fetch wards error", err);
            showToast("Không thể tải danh sách Phường/Xã", "error");
        } finally {
            setLoadingLocations(false);
        }
    };

    // 5. THAY ĐỔI PHƯỜNG / XÃ
    const handleWardChange = (e) => {
        const wCode = e.target.value;
        const wName = e.target.options[e.target.selectedIndex].text;

        setFormData(prev => ({
            ...prev,
            wardCode: wCode,
            ward: wName
        }));
    };

    // 6. XỬ LÝ LƯU ĐỊA CHỈ MỚI
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.city || !formData.ward) {
            showToast("Vui lòng chọn Tỉnh/Thành phố và Phường/Xã!", "error");
            return;
        }

        try {
            setSubmitting(true);
            await apiRequest("/user/addresses", {
                method: "POST",
                body: JSON.stringify(formData)
            });
            showToast("Thêm địa chỉ mới thành công!");
            setIsModalOpen(false);
            fetchAddresses();
        } catch (err) {
            console.error("Save address error", err);
            showToast(err.message || "Lỗi khi lưu địa chỉ", "error");
        } finally {
            setSubmitting(false);
        }
    };

    // 7. THIẾT LẬP MẶC ĐỊNH
    const handleSetDefault = async (addressId) => {
        try {
            await apiRequest(`/user/addresses/${addressId}/set-default`, {
                method: "PATCH"
            });
            showToast("Đã đặt làm địa chỉ mặc định!");
            fetchAddresses();
        } catch (err) {
            console.error("Set default address error", err);
            showToast(err.message || "Lỗi khi thiết lập mặc định", "error");
        }
    };

    // 8. XÓA ĐỊA CHỈ
    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            setSubmitting(true);
            await apiRequest(`/user/addresses/${deleteTarget.id}`, {
                method: "DELETE"
            });
            showToast("Xóa địa chỉ thành công!");
            setDeleteTarget(null);
            fetchAddresses();
        } catch (err) {
            console.error("Delete address error", err);
            showToast(err.message || "Không thể xóa địa chỉ này", "error");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="loading-state">Đang tải sổ địa chỉ...</div>;

    return (
        <div style={{ maxWidth: 760, margin: "0 auto", padding: "10px 0" }}>
            {/* THANH TIÊU ĐỀ + NÚT THÊM */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h3 style={{ margin: 0, fontSize: "1.25rem", color: "#1e293b" }}>Sổ địa chỉ của tôi</h3>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleOpenAddModal}
                >
                    + Thêm địa chỉ mới
                </button>
            </div>

            {/* DANH SÁCH ĐỊA CHỈ DẠNG CARD */}
            {addresses.length === 0 ? (
                <div className="empty-state">Bạn chưa lưu địa chỉ giao hàng nào.</div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {addresses.map((addr) => (
                        <div
                            key={addr.id}
                            style={{
                                border: addr.isDefault ? "2px solid #2563eb" : "1px solid #e2e8f0",
                                borderRadius: 8,
                                padding: 18,
                                background: addr.isDefault ? "#eff6ff" : "#fff",
                                transition: "all 0.2s ease"
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    <strong style={{ fontSize: "1rem", color: "#1e293b" }}>{addr.receiverName}</strong>
                                    <span style={{ color: "#64748b", fontSize: "0.875rem" }}>({addr.phone})</span>
                                    {addr.isDefault && (
                                        <span style={{
                                            background: "#2563eb",
                                            color: "#fff",
                                            fontSize: "0.75rem",
                                            padding: "2px 10px",
                                            borderRadius: 12,
                                            fontWeight: 600
                                        }}>
                                            Mặc định
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* ĐỊA CHỈ 2 CẤP THỂ HIỆN RÕ RÀNG */}
                            <p style={{ margin: 0, color: "#475569", fontSize: "0.9rem", lineHeight: 1.5 }}>
                                {addr.streetAddress}{addr.ward ? `, ${addr.ward}` : ""}{addr.city ? `, ${addr.city}` : ""}
                            </p>

                            <div style={{ display: "flex", gap: 10, marginTop: 14, justifyContent: "flex-end" }}>
                                {!addr.isDefault && (
                                    <button
                                        type="button"
                                        className="btn btn-outline btn-sm"
                                        onClick={() => handleSetDefault(addr.id)}
                                    >
                                        Thiết lập mặc định
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className="btn btn-danger btn-sm"
                                    onClick={() => setDeleteTarget(addr)}
                                >
                                    Xóa
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* MODAL 1: THÊM ĐỊA CHỈ MỚI */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
                        <div className="modal-header">
                            <h3 style={{ margin: 0 }}>Thêm địa chỉ giao hàng</h3>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 14, padding: "18px 24px" }}>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                    <div>
                                        <label className="form-label">Tên người nhận *</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder="VD: Duy Giang"
                                            value={formData.receiverName}
                                            onChange={(e) => setFormData({ ...formData, receiverName: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="form-label">Số điện thoại *</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder="VD: 0987654321"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* BỘ CHỌN ĐỊA CHỈ 2 CẤP (TỈNH -> PHƯỜNG) */}
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                    <div>
                                        <label className="form-label">Tỉnh / Thành phố *</label>
                                        <select
                                            className="form-input"
                                            value={formData.provinceCode}
                                            onChange={handleProvinceChange}
                                            required
                                        >
                                            <option value="" disabled>-- Chọn Tỉnh/Thành --</option>
                                            {provinces.map((p) => (
                                                <option key={p.code} value={p.code}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="form-label">Phường / Xã *</label>
                                        <select
                                            className="form-input"
                                            value={formData.wardCode}
                                            onChange={handleWardChange}
                                            disabled={!wards.length || loadingLocations}
                                            required
                                        >
                                            <option value="" disabled>
                                                {loadingLocations ? "Đang tải..." : "-- Chọn Phường/Xã --"}
                                            </option>
                                            {wards.map((w) => (
                                                <option key={w.code} value={w.code}>{w.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="form-label">Số nhà, tên đường *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="VD: Số 123 Đường Nguyễn Trãi"
                                        value={formData.streetAddress}
                                        onChange={(e) => setFormData({ ...formData, streetAddress: e.target.value })}
                                        required
                                    />
                                </div>

                                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", marginTop: 4 }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.isDefault}
                                        onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                                    />
                                    <span style={{ fontSize: "0.875rem", color: "#334155" }}>Đặt làm địa chỉ mặc định</span>
                                </label>
                            </div>

                            <div className="modal-footer" style={{ padding: "14px 24px", display: "flex", justifyContent: "flex-end", gap: 10 }}>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={() => setIsModalOpen(false)}
                                    disabled={submitting}
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={submitting}
                                >
                                    {submitting ? "Đang lưu..." : "Lưu địa chỉ"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: CUSTOM CONFIRM MODAL XÁC NHẬN XÓA */}
            {deleteTarget && (
                <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 400, textAlign: "center" }}>
                        <div className="modal-header" style={{ justifyContent: "center" }}>
                            <h3 style={{ margin: 0 }}>Xác nhận xóa địa chỉ</h3>
                        </div>
                        <div className="modal-body" style={{ padding: "16px 0" }}>
                            <p style={{ margin: 0, color: "#475569" }}>
                                Bạn có chắc chắn muốn xóa địa chỉ của người nhận <strong>"{deleteTarget.receiverName}"</strong> không?
                            </p>
                        </div>
                        <div className="modal-footer" style={{ justifyContent: "center", gap: 12 }}>
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => setDeleteTarget(null)}
                                disabled={submitting}
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                className="btn btn-danger"
                                onClick={handleConfirmDelete}
                                disabled={submitting}
                            >
                                {submitting ? "Đang xóa..." : "Xóa ngay"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AddressManagement;