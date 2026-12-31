# QuizNote

Ứng dụng làm bài trắc nghiệm cá nhân từ tệp TXT, hỗ trợ đánh dấu ghi chú (`*`), lưu tiến độ cục bộ (IndexedDB), hoạt động offline (PWA) và xuất đáp án dạng plain text (`1A 2B* 3C 4D*`).

## Tính năng chính

- **Nhập tệp TXT:** Hỗ trợ kéo-thả hoặc chọn tệp `.txt` (UTF-8 tiếng Việt), nhận diện các định dạng `Câu 1:`, `1.`, `1)`, `Question 1:`.
- **Xem trước & Kiểm tra lỗi:** Hiển thị số câu hỏi, cảnh báo trùng số/thiếu đáp án trước khi làm bài.
- **Làm bài & Ghi chú (`*`):** Tự động lưu đáp án, trạng thái đánh dấu `*` và vị trí câu hỏi vào IndexedDB. Hỗ trợ phím tắt trên Desktop (`←`/`→`, `A`–`E`, `N`) và thanh điều hướng ngón cái trên Mobile.
- **Xuất kết quả Plain Text:** Sao chép nhanh (có fallback cho trình duyệt hạn chế Clipboard API) hoặc tải về tệp `.txt`.
- **PWA & Offline:** Cài đặt được trên Android, iOS Safari và Desktop; hoạt động offline sau lần tải đầu tiên.

## Cài đặt & Chạy cục bộ

```bash
npm install
npm run dev
```

## Kiểm tra & Build

```bash
npm test        # Chạy unit tests (Vitest)
npm run lint    # Kiểm tra lint (oxlint)
npm run build   # Build production ra thư mục dist/
```

## Hướng dẫn Deploy lên Cloudflare Pages (Free)

Ứng dụng là static site hoàn toàn, không cần backend hay biến môi trường.

### Cách 1: Direct Upload
1. Chạy `npm run build` để tạo thư mục `dist/`.
2. Đăng nhập [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
3. Đặt tên dự án và tải lên toàn bộ thư mục `dist/`.

### Cách 2: Kết nối Git (GitHub / GitLab)
1. Đẩy mã nguồn lên repository Git.
2. Vào **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Cấu hình build:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Nhấn **Save and Deploy**.
