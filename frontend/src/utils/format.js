const ORDER_STATUS_LABELS = {
    COMPLETED: 'Hoàn thành',
    PENDING: 'Chờ xử lý',
    PROCESSING: 'Đang xử lý',
    SHIPPED: 'Đang giao',
    CANCELLED: 'Đã hủy',
};

const ROLE_LABELS = {
    ADMIN: 'Quản trị viên',
    USER: 'Người dùng',
};

export function formatDateTime(value) {
    if (!value) return '—';
    
    let date;
    if (typeof value === 'string') {
        const parts = value.split('T');
        if (parts.length === 2) {
            const dateParts = parts[0].split('-');
            const timeParts = parts[1].split(':');
            if (dateParts.length === 3 && timeParts.length >= 2) {
                const year = parseInt(dateParts[0], 10);
                const month = parseInt(dateParts[1], 10) - 1; // 0-indexed month
                const day = parseInt(dateParts[2], 10);
                const hour = parseInt(timeParts[0], 10);
                const minute = parseInt(timeParts[1], 10);
                const second = timeParts[2] ? parseInt(timeParts[2], 10) : 0;
                date = new Date(year, month, day, hour, minute, second);
            }
        }
    }
    
    if (!date || Number.isNaN(date.getTime())) {
        date = new Date(value);
    }
    
    if (Number.isNaN(date.getTime())) return value;
    
    const pad = (num) => String(num).padStart(2, '0');
    const day = pad(date.getDate());
    const month = pad(date.getMonth() + 1);
    const year = date.getFullYear();
    const hour = pad(date.getHours());
    const minute = pad(date.getMinutes());
    
    return `${hour}:${minute} ${day}/${month}/${year}`;
}

export function formatCurrency(amount) {
    if (amount == null || Number.isNaN(Number(amount))) return '—';
    return `${Number(amount).toLocaleString('vi-VN')} VND`;
}

export function formatOrderStatus(status) {
    if (!status) return '—';
    return ORDER_STATUS_LABELS[status.toUpperCase()] || status;
}

export function formatRole(role) {
    if (!role) return '—';
    return ROLE_LABELS[role.toUpperCase()] || role;
}
