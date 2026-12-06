# Tí AI – Trợ lý Tin học 10

Bộ khung chạy được gồm giao diện chat + backend Node.js + Gemini API.

## 1. Chuẩn bị
- Cài Node.js bản LTS: https://nodejs.org/
- Tạo Gemini API key: https://aistudio.google.com/api-keys

## 2. Cài và chạy
Mở Terminal tại thư mục dự án, chạy:

```bash
npm install
```

Sao chép `.env.example` thành `.env`, rồi mở `.env` và thay giá trị `GEMINI_API_KEY` bằng API key của bạn.

Chạy ứng dụng:

```bash
npm run dev
```

Mở trình duyệt tại http://localhost:3000

## 3. Kiểm tra server
Mở http://localhost:3000/api/health. Kết quả đúng là:

```json
{"status":"ok","message":"Tí AI đang hoạt động!"}
```

## 4. Ghi chú về model
Mặc định đặt `gemini-3.5-flash-lite`. Nếu model không khả dụng với tài khoản của bạn, kiểm tra danh sách model đang được cấp quyền trong Google AI Studio và thay `GEMINI_MODEL` trong `.env` bằng tên model hỗ trợ `generateContent`.

## 5. Bảo mật
- Không gửi API key cho người khác.
- Không đưa file `.env` lên GitHub.
- Không đặt API key trong `public/script.js` hoặc HTML.
- Khi deploy, đặt `GEMINI_API_KEY` trong phần Environment/Secrets của hosting.
- Kiểm tra hạn mức, giá và điều khoản Gemini API trước khi chia sẻ ứng dụng.

## 6. Cấu trúc
- `server.js`: backend nhận câu hỏi và gọi Gemini.
- `public/index.html`: giao diện.
- `public/style.css`: thiết kế.
- `public/script.js`: xử lý chat, lịch sử và gọi `/api/chat`.
- `.env.example`: mẫu biến môi trường.
