# Cấu trúc dự án LedgerCRM

```
LedgerCRM/
├── .env                          # Biến môi trường (JWT_SECRET, MONGO_URI, ...)
├── docker-compose.yml            # Docker Compose cho môi trường dev
├── DEPLOY_RENDER.md              # Hướng dẫn deploy lên Render
│
├── server/                       # Backend Express API
│   ├── package.json
│   ├── Dockerfile
│   ├── src/
│   │   ├── index.js              # Entry point: Express app + middleware + routes
│   │   │
│   │   ├── models/               # Mongoose schemas
│   │   │   ├── Project.js        # Dự án (name, client, amount, paymentStatus, ...)
│   │   │   └── User.js           # Người dùng (username, password, role, restrictedToClient)
│   │   │
│   │   ├── controllers/          # Xử lý logic từng route
│   │   │   ├── authController.js      # Login / Register / Logout
│   │   │   ├── projectController.js   # CRUD dự án + updateStatus
│   │   │   ├── publicController.js    # Public API (không auth)
│   │   │   ├── statsController.js     # Dashboard: summary + monthly
│   │   │   ├── userController.js      # CRUD user + reset password
│   │   │   ├── clientController.js    # Lấy danh sách client
│   │   │   ├── importController.js    # Import Excel
│   │   │   └── yearController.js      # Lấy danh sách năm
│   │   │
│   │   ├── middleware/            # Middleware cho request
│   │   │   ├── auth.js           # Xác thực JWT (cookie -> Bearer)
│   │   │   ├── admin.js          # Kiểm tra role admin
│   │   │   ├── audit.js          # Ghi log hành động admin
│   │   │   └── validate.js       # Input validation (express-validator)
│   │   │
│   │   ├── routes/               # Định tuyến URL
│   │   │   ├── auth.js           # POST /login, /register, /logout
│   │   │   ├── public.js         # GET, PATCH /public/projects (không auth)
│   │   │   ├── projects.js       # CRUD /projects
│   │   │   ├── stats.js          # GET /stats/summary, /monthly
│   │   │   ├── users.js          # CRUD /users (admin)
│   │   │   ├── clients.js        # GET /clients
│   │   │   ├── import.js         # POST /import/excel
│   │   │   └── years.js          # GET /years
│   │   │
│   │   └── utils/
│   │       └── seed.js           # Seed dữ liệu mẫu
│   │
│   └── scripts/                  # Script tiện ích
│       ├── setPublicCodes.js     # Gán publicCode cho project cũ
│       ├── checkPassword.js      # Debug password hash
│       ├── testCreateLogin.js    # Test tạo user + login
│       └── fixAdminRole.js       # Sửa role admin
│
└── client/                       # Frontend React (Vite)
    ├── package.json
    ├── Dockerfile
    ├── vite.config.js            # Cấu hình Vite + proxy API
    ├── tailwind.config.js        # Cấu hình Tailwind CSS
    ├── index.html
    │
    └── src/
        ├── main.jsx              # Entry point React
        ├── index.css             # Global styles
        ├── App.jsx               # Router + AuthProvider
        │
        ├── api/
        │   └── client.js         # Axios instance (withCredentials, interceptor)
        │
        ├── contexts/
        │   └── AuthContext.jsx   # Auth state (user, login, register, logout)
        │
        ├── hooks/
        │   ├── useAuth.js        # Hook lấy AuthContext
        │   └── useProjects.js    # Hook CRUD projects + pagination + filters
        │
        ├── pages/
        │   ├── PublicPage.jsx    # Trang công khai (nhập mã -> xem dự án)
        │   ├── LoginPage.jsx     # Đăng nhập / Đăng ký
        │   ├── DashboardPage.jsx # Dashboard (admin): thống kê, biểu đồ
        │   ├── ProjectsPage.jsx  # Quản lý dự án: table, filter, CRUD, import
        │   ├── KanbanPage.jsx    # Kanban board: drag & drop
        │   └── UsersPage.jsx     # Quản lý user (admin)
        │
        └── components/
            ├── layout/
            │   ├── AppLayout.jsx      # Sidebar + Nav + Outlet
            │   └── ProtectedRoute.jsx # Guard: redirect nếu chưa login
            ├── dashboard/
            │   ├── StatCard.jsx       # Card thống kê
            │   └── RevenueChart.jsx   # Biểu đồ recharts
            ├── kanban/
            │   ├── KanbanBoard.jsx    # DragDropContext + columns
            │   ├── KanbanColumn.jsx   # Droppable column
            │   └── KanbanCard.jsx     # Draggable card
            ├── public/
            │   └── PublicList.jsx     # Table dự án public
            └── MultiSelect.jsx        # Select nhiều client (tag + search)
```

## Luồng dữ liệu cơ bản

```
Client (React)          Server (Express)         Database (MongoDB)
     │                       │                       │
     │── POST /api/auth/login ──> User.findOne() ──> │
     │<── { token, user } ────────────────────────────│
     │                       │                       │
     │── GET /api/projects ──> Project.find(filter) ──> │
     │<── { data, pagination } ─────────────────────────│
     │                       │                       │
     │── POST /api/import/excel ──> xlsx parse ──> Project.create() ──> │
     │<── { created, skipped } ───────────────────────────│
```
