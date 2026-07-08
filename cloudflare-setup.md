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

## Discord sync

Frontend now displays Discord data from:

- `/api/discord/profile`

Owner connect flow:

- `/api/discord/login`
- `/api/discord/callback`

Create a Discord application at:

- `https://discord.com/developers/applications`

In Discord OAuth2, add this Redirect URI:

```txt
https://YOUR_DOMAIN/api/discord/callback
```

On Cloudflare Worker `profile`, add these Variables and Secrets:

- `DISCORD_CLIENT_ID`
  - Discord application Client ID.
- `DISCORD_CLIENT_SECRET`
  - Discord application Client Secret.
  - Store as Secret.
- `DISCORD_REDIRECT_URI`
  - Example: `https://YOUR_DOMAIN/api/discord/callback`
  - Must exactly match the Redirect URI in Discord.
- `DISCORD_TARGET_USER_ID`
  - Your Discord user ID.
  - This prevents visitors from connecting their own Discord account to your profile.
- `DISCORD_USE_LANYARD`
  - Optional.
  - Set `true` if you want the site to try loading live status/RPC from Lanyard.
  - Set `false` if you only want OAuth profile data.
- `DISCORD_LANYARD_USER_ID`
  - Optional.
  - Usually same as `DISCORD_TARGET_USER_ID`.

Storage:

- The Discord profile cache can reuse the existing KV binding `PROFILE_VIEWS`.
- If you want a separate KV namespace, create one and bind it as `DISCORD_PROFILE`.

First connect:

1. Deploy the Worker.
2. Open `https://YOUR_DOMAIN/api/discord/login`.
3. Approve Discord OAuth with your Discord account.
4. Open the profile page again.

What can show:

- Discord display name.
- Discord avatar.
- Avatar decoration if Discord returns it.
- Public Discord badges from `public_flags`.
- Primary guild/server tag if Discord returns it.
- Live status/RPC only when Lanyard is enabled and your Discord account is available there.

## Like and secret unlock logs

New endpoints:

- `/api/like`
- `/api/secret-unlock`

The like button stores:

- `likes:total`
- `like:<hashed-ip>`

The secret quiz stores successful unlocks:

- `secret-unlocks:total`
- `secret-unlock:<date>:<hashed-ip>`

These records use the existing KV binding:

- `PROFILE_VIEWS`

Optional notification:

- Add `SECRET_UNLOCK_WEBHOOK_URL` as a Cloudflare Secret if you want a Discord webhook notification whenever someone answers all 5 questions and enters their name.

## 3. Deploy

Project hiện hỗ trợ 2 cách deploy.

### Cách A: Worker Builds / `npx wrangler deploy`

Nếu Cloudflare bắt buộc dùng deploy command:

```bash
npx wrangler deploy
```

Repo đã có:

- `worker.js`: entrypoint cho Worker.
- `wrangler.jsonc`: cấu hình Worker + static assets.
- `scripts/sync-public.mjs`: tự copy file tĩnh vào `public/` khi Cloudflare chạy `bun install`.

Với cách này, cần cấu hình ở Worker:

- KV binding:
  - `PROFILE_VIEWS`
- Variables/secrets:
  - `SECRET_SESSION_KEY`
  - `SECRET_URL`
  - `SECRET_LABEL` nếu muốn
  - `VIEW_COUNTER_SALT` nếu muốn

### Cách B: Cloudflare Pages Git deploy

Nếu bạn deploy bằng Cloudflare Pages:

- framework preset: `None`
- build command: để trống
- build output directory: `.`
- deploy command: để trống

Cloudflare sẽ tự phục vụ:

- file tĩnh từ thư mục gốc
- function từ thư mục `functions/`

Với cách Pages thuần, không cần deploy command `npx wrangler deploy`. Chỉ dùng lệnh đó khi bạn chọn Cách A và muốn deploy theo luồng Worker.

Nếu muốn deploy bằng CLI Pages thì dùng lệnh:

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
