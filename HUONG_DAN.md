# Louis Golf Academy 2.0: hướng dẫn chạy thử và đưa lên kho ứng dụng

App viết bằng Expo (React Native), một mã nguồn chạy cả Android và iOS. Toàn bộ nội dung 12 buổi, 37 hình và 5 phụ lục lấy từ file `Giao_trinh_Golf_Louis_12_buoi_V4.docx` và nằm sẵn trong app, nên học viên đọc được cả khi không có mạng.

## Tính năng
- **Trang chủ**: tin golf trong nước và quốc tế, giải golf sắp tới tại Việt Nam, nút học tiếp. Bấm vào tin sẽ mở bài gốc của báo.
- **Học tập**: 12 buổi chia 3 giai đoạn. Mỗi buổi có 4 bài đọc, video thị phạm ngay dưới mỗi bài, 1 trang thực hành và 1 bài kiểm tra 4 câu (đạt từ 3/4). Bấm vào hình để mở toàn màn hình và phóng 1x/2x/3x.
- **Video**: thư viện 74 video thị phạm của V4, lọc theo nhóm (nền tảng, gậy sắt, hybrid & wood, driver, short game, putting, luật) và tìm theo từ khóa; đánh dấu video đã xem.
- **Luyện tập**: KPI từng buổi, checklist tự luyện tích được, ghi kết quả mỗi lần kiểm tra KPI (Đạt / Chưa đạt kèm ghi chú) và xem lịch sử.
- **Tiến độ**: phần trăm bài đã học, số bài kiểm tra đạt, số KPI đạt, số video đã xem; ghi chú "Kết quả / Lỗi cần ôn" từng buổi.
- **Tra cứu** (trong Học tập): lộ trình, bảng setup theo nhóm gậy, đánh giá cuối khóa, nhật ký, từ điển Anh–Việt, nguồn tham khảo.

Toàn bộ dữ liệu học viên lưu trên máy của họ, chưa có tài khoản hay máy chủ. Quản lý lớp, giao bài và nhận xét video swing thuộc giai đoạn 2.

Câu hỏi kiểm tra nằm trong `src/content/quizzes.ts`, soạn theo nội dung V4; anh có thể sửa câu chữ, đáp án (`answer` đếm từ 0) và lời giải thích ở đó.

## 1. Chạy thử trên điện thoại (miễn phí, 10 phút)
Cần máy tính có Node.js 20 trở lên.
```bash
npm install
npx expo start
```
Cài app **Expo Go** trên điện thoại, quét mã QR hiện ra. Muốn xem trên trình duyệt: `npx expo start --web`.

## 2. Tài khoản cần có (anh tự đăng ký)
| Kho | Chi phí | Ghi chú |
|---|---|---|
| Apple App Store | 99 USD/năm (Apple Developer Program) | Cần Apple ID, xác minh danh tính. Không cần máy Mac vì EAS build trên đám mây. |
| Google Play | 25 USD trả một lần | Tài khoản **cá nhân** mới phải chạy closed test với ít nhất 12 người thử liên tục 14 ngày trước khi được phát hành công khai. Tài khoản **tổ chức** (cần mã số D-U-N-S) không bị yêu cầu này. |
| Expo (EAS) | Miễn phí ở gói cơ bản | Dùng để build file cài đặt và nộp lên kho. |

## 3. Build và nộp
```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview   # file APK gửi người thử cài trực tiếp
npx eas-cli@latest build --platform all --profile production    # bản nộp kho (AAB cho Android, IPA cho iOS)
npx eas-cli@latest submit --platform ios
npx eas-cli@latest submit --platform android
```
Mã định danh app đang đặt là `com.louisgolf.foundations` trong `app.json`. Nên đổi sang tên miền/thương hiệu của anh **trước lần nộp đầu tiên**, vì sau đó không đổi được.

## 4. Hồ sơ trên kho cần chuẩn bị
- Tên app, mô tả ngắn và dài (tiếng Việt), từ khóa.
- Ảnh chụp màn hình (thư mục `screenshots/` có sẵn bản xem trước), icon 1024×1024 (`assets/icon.png`, có thể thay bằng logo riêng).
- **Chính sách quyền riêng tư** (bắt buộc cả 2 kho, phải là một đường link). App không thu thập dữ liệu cá nhân, tiến độ và ghi chú chỉ lưu trên máy người dùng. Có thể đăng một trang ngắn nói đúng điều này.
- Phân loại nội dung: giáo dục / thể thao, mọi lứa tuổi.

## 5. Cập nhật nội dung giáo trình
Khi có bản Word mới:
```bash
python3 scripts/docx_to_json.py Giao_trinh_moi.docx /tmp/content.json
# chép hình từ file docx (giải nén, thư mục word/media) vào assets/lessons/
python3 scripts/post_process.py /tmp/content.json assets/lessons src/content/content.json src/content/images.ts
```
Script dựa trên kiểu đoạn văn của file Word (Kicker "BUỔI NN / … • BÀI ĐỌC n/4", Heading 1, Heading 2, Caption), nên giữ nguyên các kiểu này khi sửa giáo trình. Sửa chữ nhỏ có thể đẩy lên máy học viên ngay bằng `eas update`, không cần nộp lại kho.

## 6. Tin tức và lịch giải
- GitHub Actions chạy mỗi giờ: `scripts/news/build.mjs` đọc các RSS trong `scripts/news/sources.json`, lọc tin golf, tạo `news.json` rồi phát hành cùng bản web. App tải file này, không cần máy chủ và không cần nộp lại kho.
- **Thêm hoặc bỏ báo**: sửa `scripts/news/sources.json`. `golfOnly: false` nghĩa là RSS thể thao chung, script tự lọc tin golf. Không dùng RSS của Google News: điều khoản của họ chỉ cho dùng cá nhân, phi thương mại.
- **Sửa lịch giải**: sửa `src/content/live/tournaments.json`. Có ngày chính thức thì dùng `start` và `end` (2027-11-04), chưa có thì dùng `month` (2027-03). Nhớ đổi `updatedAt`, vì app chỉ nhận bản có ngày bằng hoặc mới hơn.
- Xem nguồn nào lỗi: tab Actions trên GitHub, bước "Collect golf news".
- GitHub tự tắt lịch chạy nếu kho mã công khai không có hoạt động trong 60 ngày; khi đó vào tab Actions bật lại.
- Chạy thử trên máy: `npm run build:news`, kiểm tra bộ đọc RSS: `npm run test:news`.

## 7. Thông báo
- Học viên bật ở nút chuông trên Trang chủ. Có hai loại: tin golf mới và nhắc giải trước một ngày. Không cần máy chủ, không thu thập mã thiết bị.
- Điện thoại quyết định lúc kiểm tra tin (tối thiểu 3 giờ một lần), nên tin có thể đến chậm.
- Giải chỉ có `month` thì chưa nhắc. Khi điền `start` trong `tournaments.json`, app tự đặt lời nhắc.
- Có thêm thư viện native nên phải **build bản cài mới**, `eas update` không đủ. Kiểm tra tin nền trên iPhone cần máy thật, không chạy trên trình giả lập.
- Quy tắc chọn tin và giờ nhắc: `src/lib/alertRules.ts`, kiểm tra bằng `npm run test:alerts`.

## Cấu trúc mã
- `src/app/` các màn hình (Expo Router): `(tabs)/index` Trang chủ, `(tabs)/learn` Học tập, `tournaments` lịch giải, `reference` Tra cứu, `(tabs)/progress` Tiến độ, `lesson/[id]` đọc bài, `ref/[key]` trang phụ lục.
- `src/components/PageView.tsx` hiển thị đoạn văn, hình, bảng, khung ghi chú.
- `src/lib/progress.tsx` lưu tiến độ và ghi chú (AsyncStorage).
- `src/content/` nội dung giáo trình đã chuyển sang JSON.
