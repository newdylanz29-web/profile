# Chạy project này trên Cloudflare

Project này đã được chuyển từ `PHP` sang `Cloudflare Pages Functions`.

## Những gì đã đổi

- `api/view.php` -> `functions/api/view.js`
- `api/secret-unlock.php` -> `functions/api/secret-unlock.js`
- `api/secret-link.php` -> `functions/api/secret-link.js`
- Frontend giờ gọi:
  - `/api/view`
  - `/api/secret-unlock`
  - `/api/secret-link`

## Cần cấu hình trên Cloudflare

### 1. Tạo KV namespace cho lượt xem

Vào `Workers & Pages` -> `KV` -> tạo 1 namespace mới, ví dụ:

- `holyfox-profile-views`

Sau đó vào project Pages của bạn:

- `Settings` -> `Functions` -> `KV namespace bindings`
- tạo binding:
  - `Variable name`: `PROFILE_VIEWS`
  - `KV namespace`: chọn namespace vừa tạo

## 2. Thêm biến môi trường

Trong project Pages:

- `Settings` -> `Environment variables`

Thêm các biến sau:

- `SECRET_SESSION_KEY`
  - giá trị: một chuỗi dài ngẫu nhiên, khó đoán
  - ví dụ: `holyfox_super_secret_key_change_me_2026`

- `SECRET_URL`
  - giá trị: đường link bí mật thật sự mà bạn muốn mở
  - ví dụ: `https://your-secret-link.example.com`

- `SECRET_LABEL`
  - không bắt buộc
  - ví dụ: `Mở đường link bí mật`

- `VIEW_COUNTER_SALT`
  - không bắt buộc
  - dùng để băm IP cho phần đếm view

## 3. Deploy

Nếu bạn deploy bằng Cloudflare Pages:

- framework preset: `None`
- build command: để trống
- build output directory: `.`
- deploy command: để trống

Cloudflare sẽ tự phục vụ:

- file tĩnh từ thư mục gốc
- function từ thư mục `functions/`

Không dùng deploy command `npx wrangler deploy` cho project này. Lệnh đó là luồng deploy Worker, nên Wrangler sẽ cố tạo/cập nhật Worker tên `profile` và có thể báo lỗi:

```txt
A Worker named "profile" already exists
```

Nếu muốn deploy bằng CLI thì dùng lệnh Pages:

```bash
npm run deploy:pages
```

Lệnh này tương đương:

```bash
npx wrangler pages deploy . --project-name=profile
```

## 4. Lưu ý quan trọng

- Lượt xem hiện dùng `KV`, phù hợp với profile cá nhân và traffic vừa phải.
- Phần bí mật không còn dùng `PHP session`, mà dùng cookie đã ký bằng `SECRET_SESSION_KEY`.
- Link bí mật không nằm trong mã frontend nữa nếu bạn đặt trong `SECRET_URL` trên Cloudflare.

## 5. Test sau khi deploy

Hãy kiểm tra:

1. Góc dưới có hiện số mắt xem không.
2. Trả lời đúng 5 câu thì có mở được bức thư không.
3. Khi bấm mở thư thì có hiện nút link bí mật không.

Nếu phần bí mật vẫn không hiện:

- kiểm tra `SECRET_SESSION_KEY`
- kiểm tra `SECRET_URL`
- kiểm tra request `/api/secret-unlock` và `/api/secret-link` trong tab Network

Nếu mắt xem vẫn là `--`:

- kiểm tra binding `PROFILE_VIEWS` đã gắn đúng chưa
- kiểm tra request `/api/view` có trả về lỗi `500` không
