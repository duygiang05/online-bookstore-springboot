const API_BASE_URL = '/api';

export async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = {
        ...options.headers,
    };

    // Only set Content-Type if it's not FormData (for file uploads if any)
    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    // =========================================================================
    // 💥 XỬ LÝ TOKEN HẾT HẠN (401) HOẶC KHÔNG CÓ QUYỀN TRUY CẬP (403)
    // =========================================================================
    if (response.status === 401 || response.status === 403) {
        // Xóa token cũ hết hạn khỏi storage
        localStorage.removeItem('token');
        localStorage.removeItem('user'); // nếu có lưu trữ info user

        // Kiểm tra tránh lặp vô tận (nếu đang ở trang /login sẵn rồi)
        if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login';
        }
        throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    }

    // Xử lý các lỗi HTTP khác (400, 404, 500,...)
    if (!response.ok) {
        let errorMsg = `API Error: ${response.status}`;
        try {
            const errData = await response.json();
            if (errData && errData.message) {
                errorMsg = errData.message;
            }
        } catch (_) {}
        throw new Error(errorMsg);
    }

    const text = await response.text();
    if (text) {
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed === 'object' && 'result' in parsed) {
            return parsed.result;
        }
        return parsed;
    }
    return {};
}