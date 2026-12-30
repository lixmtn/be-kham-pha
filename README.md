# Bé Khám Phá 🪐🎋

App iPad (PWA, chạy offline) cho bé gái 4–5 tuổi khám phá **khoa học**, **các nhà khoa học** và **cổ tích Việt Nam**.
Nghe là chính (giọng tiếng Việt của iPad), chữ ngắn, chạm vào nhân vật / bộ phận để nghe tên và lời thoại. Hình vẽ là SVG tự vẽ, không cần mạng.

## Chủ đề
| Chủ đề | Bài |
|---|---|
| 🪐 Vũ Trụ | Hệ Mặt Trời, Ngày và Đêm, Mặt Trăng, Chòm Sao, Phóng Tên Lửa |
| 🫀 Cơ Thể Em | Bên trong cơ thể, Trái tim, Hành trình miếng ăn, 5 Giác quan, Đánh răng |
| 🔬 Nhà Khoa Học | Newton, Galileo, Archimedes, Marie Curie, Edison, Darwin, Einstein, Lương Định Của — mỗi người có chuyện kể + thí nghiệm |
| 🎋 Cổ Tích Việt Nam | Cây tre trăm đốt, Thánh Gióng, Sơn Tinh Thủy Tinh, Sự tích dưa hấu, Tấm Cám, Ăn khế trả vàng, Con Rồng cháu Tiên |

- Mỗi bài xong được 1 hình dán trong "📒 Hình dán của bé".
- **Song ngữ 🇻🇳 / 🇬🇧**: chạm lá cờ ở góc trái trang chủ (hoặc trong ⚙️) để đổi ngôn ngữ — chữ, giọng đọc, lời nhân vật đều đổi. Hình dán giữ nguyên.
- Phụ huynh: giữ ⚙️ 1 giây để đổi tên bé, giọng đọc, tốc độ đọc.

## Cấu trúc
- `art.js` — thư viện hình SVG (người, con vật, cảnh vật) dùng chung
- `app.js` — điều hướng, giọng đọc, âm thanh, thẻ thông tin, trình kể chuyện, kéo-thả, hình dán
- `space.js`, `body.js`, `scientists.js`, `tales.js` — mỗi file đăng ký 1 chủ đề bằng `KP.module({...})`

## Thêm chữ mới
Mọi chuỗi hiển thị/đọc viết dạng `L('tiếng Việt', 'English')` (hàm toàn cục trong `app.js`).

## Chạy thử
```
python3 -m http.server 8796
```
Phát hành bản mới: tăng `V` trong `sw.js` rồi push lên.
