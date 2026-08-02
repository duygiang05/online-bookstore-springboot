# Hướng Dẫn Tổ Chức Cấu Trúc Thư Mục & Code Frontend (React + Vite)

Tài liệu này đánh giá hiện trạng dự án Front-end hiện tại và đề xuất cấu trúc thư mục chuẩn, cùng các nguyên tắc viết code sạch (clean code) giúp dự án dễ bảo trì, mở rộng và phát triển lâu dài.

---

## 1. Đánh giá cấu trúc Front-end hiện tại & Các điểm cần cải thiện

Qua phân tích mã nguồn hiện tại, dưới đây là những vấn đề chính cần được tối ưu:

### ❌ Trộn lẫn Component dùng chung và Trang (Pages/Screens)
* **Vấn đề:** Thư mục `src/components` hiện tại chứa cả các component nhỏ tái sử dụng (`BookCard`, `AuthorCard`, `Review`) lẫn các trang lớn độc lập (`Cart`, `BookDetails`, `Favorite`, `MyProfile`, `AdminUsers`, `AdminCategory`, `Dashboard`).
* **Hậu quả:** Thư mục `components` trở nên rất nặng nề, khó tìm kiếm và quản lý. Đồng thời, cấu trúc thư mục `src/page` chỉ có `Home` và `Login` là không nhất quán.

### ❌ Hardcode API Endpoint & Thiếu Service Layer
* **Vấn đề:** Các API URL (ví dụ: `http://localhost:8080/books/...`, `http://localhost:8080/cart`) đang bị hardcode trực tiếp trong các component.
* **Hậu quả:** Khi cần đổi sang server production hoặc staging, bạn sẽ phải vào từng file để sửa tay. Ngoài ra, việc cấu hình Authorization Header (Bearer token) bị lặp lại ở mọi nơi.

### ❌ Quản lý Token & Trạng thái đăng nhập (Authentication) phân mảnh
* **Vấn đề:** Mã nguồn lấy token trực tiếp từ `localStorage.getItem("token")` ở nhiều component khác nhau.
* **Hậu quả:** Không có nguồn dữ liệu tập trung (Single Source of Truth) cho trạng thái đăng nhập. Giao diện không tự động cập nhật khi người dùng đăng xuất, khó quản lý thông tin User hiện tại.

### ❌ Thiếu cơ chế bảo vệ Route (Protected Routes)
* **Vấn đề:** Bất kỳ ai cũng có thể truy cập `/admin`, `/myprofile`, `/checkout` bằng cách gõ URL, dù chưa đăng nhập. 
* **Hậu quả:** Lộ giao diện admin/nhạy cảm cho khách vãng lai (dù API backend có thể chặn không trả dữ liệu, UX vẫn không tốt).

### ❌ Một số lỗi Logic React thường gặp
* **Lỗi Dependency Array trong `useEffect` ở [BookDetails.jsx](file:///c:/Users/PC/OneDrive%20-%20ptit.edu.vn/he%202026/online-bookstore-springboot/frontend/src/components/BookDetails.jsx):**
  ```javascript
  useEffect(() => {
      const laydulieu = async () => { ... }
      laydulieu()
  }, []); // Truyền mảng rỗng []
  ```
  Nếu người dùng chuyển từ cuốn sách A sang sách B (URL thay đổi từ `/books/1` sang `/books/2`), trang sẽ **không tải lại dữ liệu mới** vì dependency array không chứa `id`. Cần sửa thành `[id]`.
* **Thiếu xử lý lỗi (Error Handling):** Nếu API bị lỗi hoặc sập, ứng dụng sẽ bị treo vĩnh viễn ở trạng thái hiển thị "Đang tải dữ liệu sách...".

---

## 2. Cấu trúc thư mục chuẩn đề xuất cho React + Vite

Dưới đây là mô hình cấu trúc thư mục chuẩn công nghiệp phù hợp với dự án **Online Bookstore** của bạn:

```text
src/
├── assets/             # Ảnh, icons, fonts, CSS global (reset, variables)
│   ├── images/
│   └── styles/
│       └── global.css
├── components/         # Các component UI NHỎ, có thể TÁI SỬ DỤNG ở nhiều nơi
│   ├── common/         # Component dùng chung toàn dự án (Button, Input, Loading, Card, Modal)
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   └── BookCard/
│   │       ├── BookCard.jsx
│   │       └── BookCard.module.css # Sử dụng CSS Modules tránh trùng class
│   └── layout/         # Component bố cục (Header, Footer, Sidebar)
│       ├── Header.jsx
│       ├── Footer.jsx
│       └── AdminLayout.jsx
├── context/            # Các Context quản lý state toàn cục (Auth, Cart, Theme)
│   ├── AuthContext.jsx # Quản lý token, thông tin user đăng nhập
│   └── CartContext.jsx # Quản lý số lượng giỏ hàng realtime toàn trang
├── hooks/              # Custom hooks dùng chung (useAuth, useFetch, useDebounce)
│   ├── useAuth.js
│   └── useCart.js
├── pages/              # Các TRANG chính của ứng dụng (tương ứng với Route)
│   ├── home/
│   │   └── HomePage.jsx
│   ├── auth/
│   │   ├── LoginPage.jsx
│   │   └── RegisterPage.jsx
│   ├── book/
│   │   └── BookDetailPage.jsx
│   ├── cart/
│   │   └── CartPage.jsx
│   ├── checkout/
│   │   └── CheckoutPage.jsx
│   └── admin/          # Phân khu riêng cho quản trị viên
│       ├── DashboardPage.jsx
│       ├── AdminUsers.jsx
│       └── AdminCategories.jsx
├── services/           # Quản lý kết nối API (Axios client config, API requests)
│   ├── api.js          # Khởi tạo Axios/Fetch instance, cấu hình Base URL và interceptors
│   ├── bookService.js  # Các API liên quan tới Sách
│   ├── authService.js  # Các API đăng nhập, đăng ký
│   └── cartService.js  # Các API giỏ hàng
├── utils/              # Các hàm trợ giúp dùng chung (Format tiền tệ, định dạng ngày, v.v.)
│   ├── format.js       # ví dụ: formatCurrency(price)
│   └── storage.js      # helper cho localStorage
├── App.jsx             # Định nghĩa Routes và các Provider
└── main.jsx            # Điểm khởi đầu của ứng dụng (Mount DOM)
```

---

## 3. Chi tiết cách tổ chức và viết code

### 3.1. Tách biệt Trang (Pages) và Component
* **Trang (Pages):** Là những component gắn liền với route (Ví dụ: `HomePage`, `BookDetailPage`). Chúng đảm nhận việc:
  * Lấy params từ URL (ví dụ: `useParams`).
  * Gọi API lấy dữ liệu thô.
  * Truyền dữ liệu xuống các component con.
* **Component con (Components):** Chỉ nhận dữ liệu qua `props`, xử lý hiển thị giao diện và tương tác cơ bản (Ví dụ: `BookCard`, `ReviewList`, `SearchInput`). Điều này giúp bạn dễ dàng tái sử dụng `BookCard` ở trang Chủ, trang Tìm Kiếm lẫn trang Danh Sách Yêu Thích.

### 3.2. Quản lý API tập trung (Service Layer)

Tạo file [src/services/api.js](file:///c:/Users/PC/OneDrive%20-%20ptit.edu.vn/he%202026/online-bookstore-springboot/frontend/src/services/api.js) để quản lý cấu hình chung. Bạn có thể sử dụng thư viện `axios` để tự động đính kèm Token cho mọi request:

```javascript
import axios from 'axios';

// Định nghĩa base URL qua biến môi trường (.env), mặc định là localhost:8080
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tự động đính kèm Token từ localStorage vào Header của mọi request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
```

Sau đó tạo các file service chuyên biệt như [src/services/bookService.js](file:///c:/Users/PC/OneDrive%20-%20ptit.edu.vn/he%202026/online-bookstore-springboot/frontend/src/services/bookService.js):

```javascript
import api from './api';

export const bookService = {
  getBooks: async (page = 0, size = 10) => {
    const response = await api.get(`/books?page=${page}&size=${size}`);
    return response.data;
  },
  
  getBookById: async (id) => {
    const response = await api.get(`/books/${id}`);
    return response.data;
  }
};
```

Ở component trang, bạn chỉ cần gọi:
```javascript
import { bookService } from '../../services/bookService';

useEffect(() => {
  const fetchBook = async () => {
    try {
      const data = await bookService.getBookById(id);
      setBook(data);
    } catch (err) {
      // Xử lý lỗi UI ở đây
      setError("Không thể tải thông tin sách");
    }
  };
  fetchBook();
}, [id]); // Đầy đủ dependency id!
```

### 3.3. Sử dụng Context API để quản lý trạng thái đăng nhập

Tạo [src/context/AuthContext.jsx](file:///c:/Users/PC/OneDrive%20-%20ptit.edu.vn/he%202026/online-bookstore-springboot/frontend/src/context/AuthContext.jsx) để tránh việc mọi component phải tự truy cập `localStorage`:

```javascript
import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      // Gọi API lấy thông tin profile user hiện tại nếu cần thiết
      // setUser(userData);
    } else {
      setUser(null);
    }
    setLoading(false);
  }, [token]);

  const login = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 3.4. Bảo vệ Route với Protected Routes

Tạo một component bọc ngoài các trang bảo mật, ví dụ [src/components/layout/ProtectedRoute.jsx](file:///c:/Users/PC/OneDrive%20-%20ptit.edu.vn/he%202026/online-bookstore-springboot/frontend/src/components/layout/ProtectedRoute.jsx):

```javascript
import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, user, loading } = useContext(AuthContext);

  if (loading) return <div>Đang xác thực...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Nếu có phân quyền Admin/User (giả sử trường user.role tồn tại)
  // if (allowedRoles && !allowedRoles.includes(user?.role)) {
  //   return <Navigate to="/" replace />;
  // }

  return <Outlet />; // Render component con bên trong route
};

export default ProtectedRoute;
```

Cấu hình trong `App.jsx` sẽ sạch đẹp và an toàn hơn rất nhiều:

```javascript
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/auth/LoginPage";
import BookDetailPage from "./pages/book/BookDetailPage";
import CartPage from "./pages/cart/CartPage";
import AdminUsers from "./pages/admin/AdminUsers";
import ProtectedRoute from "./components/layout/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/books/:id" element={<BookDetailPage />} />

        {/* Protected Routes (Phải đăng nhập) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/cart" element={<CartPage />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          {/* Thêm các route cần đăng nhập khác ở đây */}
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
```

### 3.5. Tránh xung đột CSS bằng CSS Modules

Thay vì import `.css` thông thường dẫn tới ghi đè style của nhau, hãy đổi tên file CSS thành dạng `[TênComponent].module.css` (ví dụ: `BookCard.module.css`).

Cách dùng trong file `.jsx`:
```javascript
import styles from './BookCard.module.css';

function BookCard({ book }) {
  return (
    <div className={styles.cardContainer}>
      <img className={styles.bookImage} src={book.imageUrl} alt={book.title} />
      <h3 className={styles.title}>{book.title}</h3>
    </div>
  );
}
```

Vite sẽ tự động mã hóa class name thành dạng ngẫu nhiên duy nhất (ví dụ: `_cardContainer_abc123`), giải quyết triệt để lỗi ghi đè CSS ngoài ý muốn.

---

## 4. Các bước khuyến nghị thực hiện để tái cấu trúc dự án

Nếu bạn muốn nâng cấp dự án hiện tại theo cấu trúc này, hãy làm theo các bước sau:
1. **Bước 1:** Tạo thư mục `pages/` và chuyển các file view từ `components/` sang `pages/` (Ví dụ: Đổi tên và chuyển `BookDetails.jsx` thành `pages/book/BookDetailPage.jsx`).
2. **Bước 2:** Giữ lại các component dùng chung thực sự trong `components/` (như `BookCard`, `AuthorCard`, `Header`).
3. **Bước 3:** Cài đặt thư viện `axios` (hoặc viết wrapper với `fetch`) và tạo thư mục `services/` để gom tất cả hàm gọi API về một mối. Thay thế các URL API hardcode trong các page bằng các hàm trong service.
4. **Bước 4:** Tạo `AuthContext` và sửa các component Đăng Nhập/Đăng Ký/Header sử dụng dữ liệu từ context thay vì gọi trực tiếp `localStorage`.
5. **Bước 5:** Bọc các route cần bảo mật như Giỏ hàng, Admin bằng `ProtectedRoute`.
