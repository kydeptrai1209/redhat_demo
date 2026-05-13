# Red Hat OpenShift Fullstack Demo

Demo project cho môn Cloud Computing về cách deploy một ứng dụng fullstack Node.js lên Red Hat OpenShift bằng Import from Git.

Ứng dụng gồm:

- Backend Node.js + Express chạy ở root project.
- Frontend React + Vite nằm trong thư mục `frontend`.
- Express serve API và static files từ `frontend/dist` trong cùng một service.
- Không dùng database, authentication, Dockerfile hoặc biến môi trường phức tạp.

## Cấu trúc project

```text
root/
├── package.json
├── src/
│   └── server.js
├── frontend/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── style.css
└── README.md
```

## Chạy local

```bash
npm install
npm run build
npm start
```

Mở trình duyệt tại:

```text
http://localhost:8080
```

Kiểm tra backend API:

```text
http://localhost:8080/api/health
http://localhost:8080/api/services
```

## Deploy lên Red Hat OpenShift

1. Push project lên GitHub.
2. Vào OpenShift Developer perspective.
3. Chọn **Import from Git**.
4. Chọn repository GitHub của project.
5. Để trống **Context dir**.
6. Chọn Node.js builder nếu OpenShift yêu cầu chọn builder image.
7. Đặt **Target port** là `8080`.
8. Bật **Create Route**.
9. Chọn **Deploy**.

Khi OpenShift chạy `npm start`, script ở root sẽ tự build frontend rồi chạy backend:

```json
{
  "build": "cd frontend && npm install --include=dev && npm run build",
  "start": "npm run build && node src/server.js"
}
```

## App demo thể hiện điều gì?

- OpenShift clone source code từ GitHub.
- OpenShift build application bằng Node.js Source-to-Image.
- App được chạy như một containerized application.
- Express serve cả frontend React đã build và backend API trong cùng một process.
- Route expose app ra bên ngoài cluster.
- Deployment có thể scale pod/replica để minh họa khả năng mở rộng.

## API

`GET /api/health`

```json
{
  "status": "ok",
  "message": "Backend is running on OpenShift"
}
```

`GET /api/services`

Trả về danh sách các thành phần OpenShift để frontend hiển thị dưới dạng card.
