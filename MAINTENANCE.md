# Bao tri project

Project nay da duoc tach de de nhin va de van hanh hon:

- `index.html`: chi giu khung HTML va cac nut/khung hien thi.
- `styles.css`: toan bo giao dien, animation, responsive.
- `app.js`: toan bo logic tren trinh duyet nhu Discord, album, nhac, setting, Nekko, quiz.
- `profile-data.js`: noi sua noi dung hien thi, anh, nhac, badge, cau hoi, lien ket.
- `functions/api/`: cac API chay tren Cloudflare Worker.
- `functions/_lib/`: helper dung chung cho Worker.
- `public/`: thu muc deploy duoc tao lai bang `npm run sync:public`, khong nen sua truc tiep.

Lenh nen dung:

- `npm run check`: kiem tra nhanh cu phap JS va du lieu cau hinh.
- `npm run sync:public`: dong bo file tinh sang `public/` truoc khi deploy.
- `npm run deploy`: deploy Worker bang Wrangler.

Khi them file tinh moi:

1. Dat file o thu muc goc hoac thu muc asset phu hop.
2. Neu la file/thu muc moi chua co trong `scripts/sync-public.mjs`, them ten vao `staticItems`.
3. Chay `npm run sync:public`.
4. Chay `npm run check`.

Bien Cloudflare quan trong:

- `PROFILE_VIEWS`: KV binding dung cho view/like/discord store.
- `SECRET_SESSION_KEY`: secret ky phien mo khoa.
- `SECRET_URL`: link bi mat, chi dat o Worker runtime secret.
- `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_REDIRECT_URI`.
- `DISCORD_LANYARD_USER_ID` hoac cau hinh Lanyard tuong ung de hien thi activity.
