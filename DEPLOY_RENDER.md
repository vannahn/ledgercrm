# Hướng dẫn Deploy lên Render

## Kiến trúc

```
Render Web Service (Server)     Render Static Site (Client)
     :5000                            :80
       |                                |
  Express API                    Vite build (dist/)
       |                                |
  MongoDB Atlas                    Gọi API qua CORS
```

## 1. MongoDB Atlas (Free)

1. Vào https://www.mongodb.com/atlas → Sign up / Login
2. Create cluster (M0 Sandbox - Free)
3. Database Access → Add user, nhớ username + password
4. Network Access → Add IP Address → `0.0.0.0/0` (Allow all)
5. Cluster → Connect → Drivers → Copy connection string
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/ledgercrm?retryWrites=true&w=majority
   ```

## 2. Server (Web Service)

### 2.1. Sửa file start cho production

**server/package.json** — sửa `"start"`:

```json
"scripts": {
  "dev": "node --watch --env-file ../.env src/index.js",
  "start": "node src/index.js",
  "seed": "node src/utils/seed.js"
}
```

### 2.2. Sửa index.js nếu cần

Render không dùng `.env` file. Các biến môi trường sẽ được set trên Dashboard Render.
File `src/index.js` đã dùng `dotenv/config` ở đầu, nếu không có `.env` thì nó chỉ không load được — không sao, Render dùng env từ Dashboard.

### 2.3. Tạo file render.yaml (tuỳ chọn, có thể làm bằng tay)

### 2.4. Deploy bằng tay

1. Push code lên GitHub
2. Vào https://dashboard.render.com → New → Web Service
3. Connect repo → Chọn branch
4. Settings:
   - **Name**: `ledgercrm-server` (hoặc tuỳ ý)
   - **Runtime**: Node
   - **Build Command**: `cd server && npm install`
   - **Start Command**: `cd server && npm start`
   - **Instance Type**: Free
5. Environment Variables (Add từng cái):
   - `JWT_SECRET`: chuỗi bí mật (tự tạo, ví dụ `abc123xyz...`)
   - `MONGO_URI`: chuỗi kết nối từ MongoDB Atlas
   - `CORS_ORIGIN`: URL của frontend (vd `https://ledgercrm-client.onrender.com`)
   - `NODE_ENV`: `production`

6. Deploy → Lấy URL, ví dụ: `https://ledgercrm-server.onrender.com`

### 2.5. Seed data

Sau khi deploy, chạy seed trên Render:

```bash
# Vào Render Dashboard → Shell (hoặc dùng One-off Job)
cd server && node src/utils/seed.js
```

(Lưu ý: seed script dùng `process.env.MONGO_URI`, sẽ dùng biến từ Render)

## 3. Client (Static Site)

### 3.1. Build

Trên local, chạy:

```bash
cd client
npm run build
```

Thư mục `dist/` sẽ được tạo.

### 3.2. Sửa API URL cho production

**client/vite.config.js** — proxy chỉ dùng cho dev. Khi build, API URL phải được set qua env:

Thêm file **client/.env.production**:

```
VITE_API_URL=https://ledgercrm-server.onrender.com/api
```

Sửa **client/src/api/client.js** để dùng biến môi trường:

```js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
})
```

Hoặc dùng **proxy trong production**: không cần, vì Render Static Site không hỗ trợ proxy. Cần CORS.

### 3.3. Deploy

1. Vào https://dashboard.render.com → New → Static Site
2. Connect repo → Chọn branch
3. Settings:
   - **Name**: `ledgercrm-client`
   - **Root Directory**: `client`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. Environment Variables:
   - `VITE_API_URL`: `https://ledgercrm-server.onrender.com/api`
5. Deploy → Lấy URL, ví dụ: `https://ledgercrm-client.onrender.com`

### 3.4. Cập nhật CORS

Quay lại Server Web Service → Environment → sửa `CORS_ORIGIN` = URL của client:
```
https://ledgercrm-client.onrender.com
```

## 4. Tóm tắt

| Thành phần | Cần | Ghi chú |
|-----------|-----|---------|
| MongoDB Atlas | Cluster free + User + Network | Connection string cho MONGO_URI |
| Server Web Service | Node app + Env vars | `npm start` |
| Client Static Site | Build dist/ | `VITE_API_URL` = server URL |
| CORS_ORIGIN | URL client | Set trên Server env |

## 5. Chi phí

| Dịch vụ | Free Tier | Giới hạn |
|---------|-----------|----------|
| MongoDB Atlas M0 | 512MB storage, shared RAM | Đủ cho ~100K projects |
| Render Web Service | 512MB RAM, 1 CPU | Sleep sau 15 phút không dùng |
| Render Static Site | 100GB bandwidth/tháng | Đủ cho dashboard nội bộ |

**Lưu ý**: Render Web Service free tier sẽ **sleep** sau 15 phút không có request. Khi có request mới, mất ~30-60 giây để wake up. Nếu cần luôn online thì nâng lên paid ($7/tháng).

## 6. Kiểm tra sau deploy

- `https://ledgercrm-server.onrender.com/api/public/projects` → Public API
- `https://ledgercrm-client.onrender.com` → Frontend
- `https://ledgercrm-client.onrender.com/login` → Đăng nhập
- `https://ledgercrm-client.onrender.com/public?code=unicreation` → Public page
