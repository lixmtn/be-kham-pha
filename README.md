# Bé Khám Phá 🪐🎋

App iPad (PWA, chạy offline) cho bé gái 4–5 tuổi khám phá **khoa học**, **các nhà khoa học** và **cổ tích Việt Nam**.
Nghe là chính (giọng tiếng Việt của iPad), chữ ngắn, chạm vào nhân vật / bộ phận để nghe tên và lời thoại. Hình vẽ là SVG tự vẽ, không cần mạng.

## Chủ đề
| Chủ đề | Bài |
|---|---|
| 🌾 Làng của Pony | Thế giới riêng của bé: ruộng lúa (cày → dẫn nước → cấy → chăm → gặt), sân (đập, phơi, giã gạo), bếp (vo gạo, nấu cơm, dọn mâm mời cả nhà), bãi cỏ & trâu, chuồng gà (trứng → gà con), vườn rau. Cây lớn theo **ngày thật**, thời tiết đổi theo ngày, việc ngoài đời mỗi ngày, câu hỏi bữa tối cho ba mẹ |
| 🪐 Vũ Trụ | Hệ Mặt Trời, Ngày và Đêm, Mặt Trăng, Chòm Sao, Phóng Tên Lửa |
| 🫀 Cơ Thể Em | Bên trong cơ thể, Trái tim, Hành trình miếng ăn, 5 Giác quan, Đánh răng |
| 🔬 Nhà Khoa Học | Newton, Galileo, Archimedes, Marie Curie, Edison, Darwin, Einstein, Lương Định Của — mỗi người có chuyện kể + thí nghiệm |
| 👩‍⚕️ Bé Làm Nghề | Bác sĩ, lính cứu hoả, thợ làm bánh, bác sĩ thú y, phi công, kỹ sư xây cầu, người bán hàng, nông dân |
| 🎨 Xưởng Sáng Tạo | Vẽ tự do (phòng tranh), tô màu, pha màu, chơi nhạc, xếp khối (vật lý), làm truyện có ghi âm |
| 🌍 Cổ Tích Thế Giới | Rùa và Thỏ, Ba chú heo con, Jack và cây đậu thần, Cô bé quàng khăn đỏ, Vịt con xấu xí, Sư tử và chuột, Cô bé tóc vàng |
| 🦋 Thế Giới Quanh Em | Vòng đời, khủng long, đại dương, mây và mưa, nam châm, bóng tối & ánh sáng, cảm xúc |
| 🎋 Cổ Tích Việt Nam | Cây tre trăm đốt, Thánh Gióng, Sơn Tinh Thủy Tinh, Sự tích dưa hấu, Tấm Cám, Ăn khế trả vàng, Con Rồng cháu Tiên |

- Thiết kế dựa trên nghiên cứu — xem `research/RESEARCH.md` (không điểm/streak trong làng, hỏi đoán trước khi xem, khen hành động, nhiệm vụ ngoài đời, nghỉ mắt sau 20 phút).
- Mỗi bài xong được 1 hình dán trong "📒 Hình dán của bé".
- **Song ngữ 🇻🇳 / 🇬🇧**: chạm lá cờ ở góc trái trang chủ (hoặc trong ⚙️) để đổi ngôn ngữ — chữ, giọng đọc, lời nhân vật đều đổi. Hình dán giữ nguyên.
- Phụ huynh: giữ ⚙️ 1 giây để đổi tên bé, giọng đọc, tốc độ đọc, giờ chơi, và **bật/tắt chủ đề trên trang chủ** (mặc định chỉ hiện Làng, Vũ Trụ, Cơ Thể Em, Cổ Tích VN, Bé Làm Nghề cho đỡ rối).

## Cấu trúc
- `art.js` — thư viện hình SVG (người, con vật, cảnh vật) dùng chung
- `app.js` — điều hướng, giọng đọc, âm thanh, thẻ thông tin, trình kể chuyện, kéo-thả, hình dán
- `village.js` — lõi Làng (ngày, thời tiết, giỏ, anh Khoai, nhiệm vụ ngoài đời); `village-rice.js`, `village-farm.js` — các khu
- `space.js`, `body.js`, `scientists.js`, `tales.js` — mỗi file đăng ký 1 chủ đề bằng `KP.module({...})`

## Thêm chữ mới
Mọi chuỗi hiển thị/đọc viết dạng `L('tiếng Việt', 'English')` (hàm toàn cục trong `app.js`).

## Chạy thử
```
python3 -m http.server 8796
```
Phát hành bản mới: tăng `V` trong `sw.js` rồi push lên.
