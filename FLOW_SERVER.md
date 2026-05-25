# Server Flow

## Entry Point: `src/index.js`

```
request → helmet() → cors() → express.json() → cookieParser() → routes
```

1. **helmet()** — thêm header bảo mật (HSTS, X-Frame-Options...)
2. **cors()** — chặn request từ origin không cho phép
3. **express.json({ limit: '10kb' })** — parse JSON body, giới hạn 10KB
4. **cookieParser()** — parse cookie từ request
5. **routes** — chuyển request tới route handler tương ứng

---

## Xác thực (Auth)

### Login Flow
```
Client                         Server
  │                              │
  │ POST /api/auth/login         │
  │ { username, password }       │
  │ ──────────────────────────>  │
  │                              ├── validate input (express-validator)
  │                              ├── User.findOne({ username })
  │                              ├── bcrypt.compare(password)
  │                              ├── jwt.sign({ id, role, restrictedToClient })
  │                              ├── res.cookie('token', token, { httpOnly })
  │ <── { token, user } ──────  │
```

### JWT trong cookie
- `httpOnly: true` — không thể đọc bằng JS (chống XSS)
- `sameSite: 'lax'` — gửi cookie cho request cùng site
- `maxAge: 1h` — token hết hạn sau 1 giờ
- Auth middleware đọc cookie trước, fallback `Authorization: Bearer` header

### Middleware chain
```
/auth          → rateLimiter → validateLogin → authController.login
/auth/register → rateLimiter → validateRegister → authController.register
/auth/logout   → auth → authController.logout
/projects      → auth → projectController.*
/stats         → auth → admin → statsController.*
/users         → auth → admin → audit → userController.*
/public        → (không auth) → publicController.*
```

---

## Controller Flow

### Projects
```
GET    /api/projects           → auth → list()        → Project.find(filter).sort().skip().limit()
POST   /api/projects           → auth → create()      → Project.create(body)
PUT    /api/projects/:id       → auth → update()      → Project.findById() → Object.assign() → save()
DELETE /api/projects/:id       → auth → remove()      → checkPermission() → findByIdAndDelete()
PATCH  /api/projects/:id/status → auth → updateStatus() → checkPermission() → save()
```

**Permission check (restrictedToClient):**
- Nếu user có `restrictedToClient[]`, chỉ được update/delete project có `client` trong danh sách đó
- User bị restrict không được create hoặc delete

### Stats
```
GET /api/stats/summary?month=&year=
  → allProjects.filter(targetMonth, targetYear)
  → totalRevenue = sum(amount) nếu paid, sum(amountPaid) nếu partial
  → outstandingDebt = sum(amount - amountPaid) nếu chưa paid
  → newProjects = count theo createdAt
  → projectCountByStatus

GET /api/stats/monthly?year=&month=
  → Project.find({ targetYear })
  → 12 tháng: revenue, debt, count
```

### Public (không cần auth)
```
GET  /api/public/projects?code=
  → Project.find({ paymentStatus != 'paid', targetMonth, targetYear, publicCode? })
  → Chỉ trả về: name, client, amount, amountPaid, paymentStatus, description

PATCH /api/public/projects/:id/payment
  → Project.findByIdAndUpdate(id, { paymentStatus, amountPaid? })
  → Không cần auth, chỉ cập nhật trạng thái thanh toán
```

### Import Excel
```
POST /api/import/excel (multipart file)
  → XLSX.read(buffer) → sheet_to_json({ header: 1 })
  → Mỗi dòng: parse client, name, amount, paymentStatus, date, note
  → Nếu không có ngày → dùng tháng/năm hiện tại
  → Project.create()
```

### Users (admin)
```
GET    /api/users          → User.find({}, { password: 0 })
POST   /api/users          → User.create({ username, password, role, restrictedToClient })
DELETE /api/users/:id      → User.findByIdAndDelete(id)  (không được xoá chính mình)
PUT    /api/users/:id/reset-password → user.password = password → user.save()
```

---

## Error Handling

- Lỗi validation: `400 { message: '...' }`
- Lỗi auth: `401 { message: 'No token provided' | 'Invalid token' }`
- Lỗi permission: `403 { message: 'Admin only' | 'No permission...' }`
- Không tìm thấy: `404 { message: '... not found' }`
- Server error: `500 { message: 'Internal server error' }`

Tất cả lỗi đều ghi log ở server (`console.error`) với stack trace, client chỉ nhận message chung.

---

## Audit Log

Hành động admin được ghi log:
```
[AUDIT] 2026-05-23T12:00:00.000Z | user=abc123 | action=create-user | body={...} | status=201
[AUDIT] 2026-05-23T12:01:00.000Z | user=abc123 | action=delete-user | body={...} | status=200
[AUDIT] 2026-05-23T12:02:00.000Z | user=abc123 | action=reset-password | body={...} | status=200
```
