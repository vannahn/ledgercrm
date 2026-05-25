# Client Flow

## Entry Point: `src/main.jsx`

```
ReactDOM.createRoot → <App />
```

## App: `src/App.jsx`

```
<AuthProvider>              // Context: user state + login/register/logout
  <Routes>
    /                        → <PublicPage />      // Trang công khai
    /login                   → <LoginPage />        // Đăng nhập/đăng ký
    <ProtectedRoute>         // Kiểm tra user != null
      <AppLayout />          // Sidebar + Nav
        /dashboard           → <DashboardPage />    // admin only
        /projects            → <ProjectsPage />     // Quản lý dự án
        /kanban              → <KanbanPage />        // Kanban board
        /users               → <UsersPage />         // admin only
    </ProtectedRoute>
  </Routes>
</AuthProvider>
```

---

## Auth Flow

### Login
```
LoginPage
  → handleSubmit()
    → AuthContext.login(username, password)
      → api.post('/auth/login', { username, password })
        → Server trả về { token, user }
      → api.defaults.headers.common.Authorization = Bearer <token>
      → setUser(res.data.user) → localStorage.setItem('user')
    → toast.success → navigate('/dashboard')
```

### Tự động đăng xuất (401 interceptor)
```js
// client.js
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
  }
)
```
Khi API trả về 401 → xoá user khỏi localStorage → redirect login.

---

## Component Tree

### Layout
```
AppLayout
├── sidebar (nav items, user info, logout)
│   ├── Dashboard   (admin only)
│   ├── Dự án
│   ├── Kanban
│   └── Người dùng  (admin only)
└── <Outlet /> (nội dung page)
```

### Dashboard
```
DashboardPage
├── stat cards (3 columns)
│   ├── Doanh thu (totalRevenue)
│   ├── Công nợ   (outstandingDebt)
│   └── Dự án mới (newProjects)
├── RevenueChart (recharts bar chart)
└── Tiến độ dự án (progress bars by status)
```

### Projects
```
ProjectsPage
├── filters: search, status, paymentStatus, month, year
├── table: STT, Tên, Khách hàng, Mã KH, Số tiền, TT, Tiến độ, Tháng, Thao tác
│   ├── Sửa → modal form
│   └── Xóa  (admin only, không restricted)
├── phân trang (20 projects/page)
├── Import Excel button
└── Modal CRUD form
    ├── name, client, description, amount
    ├── paymentStatus, amountPaid
    ├── targetMonth, targetYear, status
    └── publicCode
```

### Kanban
```
KanbanPage
└── KanbanBoard (DragDropContext)
    ├── KanbanColumn "To Do"        (droppable)
    │   └── KanbanCard × N         (draggable)
    ├── KanbanColumn "In Progress"
    ├── KanbanColumn "Review"
    ├── KanbanColumn "Done"
    └── KanbanColumn "Cancel"
```

### Users (admin)
```
UsersPage
├── table: username, role, restrictedToClient, Thao tác
├── Create User → modal (username, password, role, MultiSelect clients)
├── Reset Password → modal
└── Delete → confirm
```

### Public Page
```
PublicPage
├── [Không có code] → form nhập mã
└── [Có code] → table dự án unpaid/partial
    ├── STT, Dự án + Client, Số tiền, Còn nợ, Trạng thái
    └── Thao tác: dropdown (Chưa TT/Một phần/Đã TT) + input partial
```

---

## Data Flow

### useProjects hook
```
ProjectsPage (useProjects)
  │
  └── useProjects()
      ├── state: projects[], pagination, loading, filters
      ├── filters = { targetMonth, targetYear, search, status, ... }
      │
      └── fetch()
          ├── build URLSearchParams từ filters
          ├── api.get(`/projects?${qs}`)
          ├── setProjects(res.data.data)
          └── setPagination(res.data.pagination)
      │
      ├── create(data)  → api.post('/projects', data)
      ├── update(id, data) → api.put(`/projects/${id}`, data)
      ├── remove(id)    → api.delete(`/projects/${id}`)
      └── updateStatus(id, status) → api.patch(`/projects/${id}/status`, { status })
```

### Dashboard data
```
DashboardPage
  ├── api.get(`/stats/summary?month=${month}&year=${year}`)
  │     → totalRevenue, outstandingDebt, newProjects, projectCountByStatus
  └── api.get(`/stats/monthly?month=${month}&year=${year}`)
        → year, data[{ month, revenue, debt, count }]
```

### API Client
```
client.js (axios)
  ├── baseURL: '/api'
  ├── withCredentials: true  (gửi cookie)
  ├── default header: Authorization: Bearer <token>  (sau login)
  └── response interceptor: 401 → redirect /login
```

---

## Routing & Navigation

| URL | Component | Auth | Admin |
|-----|-----------|------|-------|
| `/` | PublicPage | ✗ | ✗ |
| `/login` | LoginPage | ✗ | ✗ |
| `/dashboard` | DashboardPage | ✓ | ✓ |
| `/projects` | ProjectsPage | ✓ | ✗ |
| `/kanban` | KanbanPage | ✓ | ✗ |
| `/users` | UsersPage | ✓ | ✓ |

- **ProtectedRoute**: chưa login → redirect `/login`
- **DashboardPage**: không phải admin → redirect `/projects`
- **UsersPage**: không phải admin → redirect `/dashboard` (AppLayout)
