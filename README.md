# GeoAtlas – Robinson và bài học địa lý Việt Nam

GeoAtlas là một ứng dụng web học tập tương tác về địa lý Việt Nam, lấy cảm hứng từ hành trình Robinson & Friday. Người dùng có thể khám phá bản đồ, so sánh các lớp địa lý, đọc bài học, làm quiz, nộp bài tập và theo dõi kết quả theo từng vùng đất.

Đồ án phục vụ học phần CSE122. Dữ liệu số và địa lý trong ứng dụng mang tính minh họa cho mục đích học tập.

## Mục lục

- [Tính năng](#tính-năng)
- [Chức năng theo vai trò](#chức-năng-theo-vai-trò)
- [9 vùng đất](#9-vùng-đất)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Cài đặt và chạy dự án](#cài-đặt-và-chạy-dự-án)
- [Tài khoản demo](#tài-khoản-demo)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Dữ liệu và lưu trữ](#dữ-liệu-và-lưu-trữ)
- [Reset dữ liệu](#reset-dữ-liệu)
- [Trang và điều hướng](#trang-và-điều-hướng)
- [Công cụ hỗ trợ tài liệu ảnh](#công-cụ-hỗ-trợ-tài-liệu-ảnh)
- [Kiểm thử thủ công](#kiểm-thử-thủ-công)
- [Lưu ý triển khai](#lưu-ý-triển-khai)
- [Hình ảnh và bản quyền](#hình-ảnh-và-bản-quyền)
- [Thông tin đồ án](#thông-tin-đồ-án)

## Tính năng

- Bản đồ tương tác với Leaflet và dữ liệu tỉnh thành GeoJSON.
- 9 vùng địa lý: miền núi, đồng bằng, ven biển, cao nguyên và các quần đảo.
- 4 lớp chồng kiến thức: địa hình, khí hậu, dân cư và kinh tế.
- Địa danh, công cụ và câu chuyện của Robinson & Friday cho từng vùng.
- Quiz nhiều câu hỏi kèm giải thích đáp án.
- Bài học gắn với vùng đất, địa danh và lớp bản đồ.
- Bài tập, nộp bài, chấm điểm và trả lại bài.
- Thông báo nội bộ, nhật ký hoạt động và dashboard thống kê.
- Đăng ký, đăng nhập, quên mật khẩu bằng OTP mô phỏng và quản lý hồ sơ.
- Phân quyền cho học sinh, giáo viên và quản trị viên.
- Giao diện tối/sáng, thiết kế responsive và hỗ trợ điều hướng bằng bàn phím.
- Nhạc nền tùy chọn bằng Web Audio.

## Chức năng theo vai trò

### Học sinh

- Khám phá bản đồ và các vùng địa lý.
- Bật/tắt lớp địa hình, khí hậu, dân cư và kinh tế.
- Tìm kiếm địa danh trong vùng hoặc trên toàn bản đồ.
- Đọc bài học, câu chuyện và thông tin địa lý của từng địa danh.
- Làm quiz và xem phần giải thích sau khi nộp.
- Theo dõi tiến độ học tập, bài tập và kết quả.
- Nộp bài hoặc gửi nội dung cho giáo viên.
- Quản lý thông tin cá nhân, thông báo và giao diện.

### Giáo viên

- Xem dashboard lớp học và thống kê bài nộp.
- Quản lý vùng đất, địa danh và câu chuyện.
- Xây dựng bản đồ, bài học và lớp chồng.
- Tạo, giao, chỉnh sửa hoặc lưu trữ bài tập.
- Chấm bài, ghi điểm và nhận xét.
- Trả bài để học sinh chỉnh sửa và nộp lại.

### Quản trị viên

- Quản lý tài khoản học sinh, giáo viên và quản trị viên.
- Duyệt tài khoản giảng viên đang chờ.
- Khóa/mở khóa, đổi vai trò, chỉnh sửa hoặc xóa tài khoản.
- Cấu hình khóa học, năm học và chính sách đăng ký.
- Bật/tắt vùng đất và loại lớp chồng.
- Xem nhật ký hoạt động và thống kê hệ thống.
- Khôi phục dữ liệu mẫu.

## 9 vùng đất

| Mã | Vùng | Điểm khám phá chính |
|---|---|---|
| `tdmnbb` | Trung du và miền núi Bắc Bộ | Fansipan, Sa Pa, Đồng Văn, Hạ Long |
| `dbsh` | Đồng bằng sông Hồng | Hà Nội, Tràng An |
| `btb` | Bắc Trung Bộ | Phong Nha – Kẻ Bàng, Cố đô Huế |
| `dhntb` | Duyên hải Nam Trung Bộ | Đà Nẵng, Nha Trang |
| `tn` | Tây Nguyên | Đà Lạt, Buôn Ma Thuột |
| `dnb` | Đông Nam Bộ | TP. Hồ Chí Minh, Côn Đảo |
| `dbscl` | Đồng bằng sông Cửu Long | Cần Thơ, Mũi Cà Mau |
| `hs` | Quần đảo Hoàng Sa | Rạn san hô và ngư trường |
| `ts` | Quần đảo Trường Sa | Đảo, bãi cạn, đá ngầm và tuyến hàng hải |

## Yêu cầu hệ thống

Chạy ứng dụng web:

- Trình duyệt hiện đại: Chrome, Edge, Firefox hoặc Safari.
- JavaScript được bật.
- Chấp nhận `localStorage`.
- Kết nối Internet để tải Google Fonts, Leaflet CDN (nếu trang cấu hình dùng CDN) và bản đồ nền.

Chạy công cụ tạo dữ liệu ảnh:

- Windows PowerShell 5.1 trở lên.
- Python 3.9+.
- Thư viện Pillow.
- Công cụ `curl` có khả năng truy cập Wikimedia Commons.

## Cài đặt và chạy dự án

Phần ứng dụng không có backend và không cần npm, Maven hoặc cơ sở dữ liệu.

### Cách 1: Mở trực tiếp

1. Mở thư mục `dist`.
2. Mở `index.html` bằng trình duyệt.

Một số API của trình duyệt có thể hoạt động khác nhau khi mở bằng `file://`. Khuyến nghị dùng máy chủ HTTP cục bộ.

### Cách 2: Chạy bằng Python

```powershell
cd "C:\Users\MAI AN\Desktop\918e2a9d"
python -m http.server 8080 --directory dist
```

Sau đó truy cập:

```text
http://localhost:8080/
```

### Cách 3: Chạy bằng VS Code Live Server

1. Mở thư mục dự án trong VS Code.
2. Cài extension Live Server.
3. Chuột phải vào `dist/index.html`.
4. Chọn **Open with Live Server**.

Không cần build hoặc compile JavaScript/CSS.

## Tài khoản demo

Tất cả tài khoản demo dùng mật khẩu chung:

```text
123456
```

| Vai trò | Email | Mục đích thử nghiệm |
|---|---|---|
| Học sinh | `hocsinh@geoatlas.vn` | Học bài, quiz, nộp bài |
| Giáo viên | `giaovien@geoatlas.vn` | Giao bài, chấm bài, soạn nội dung |
| Quản trị viên | `admin@geoatlas.vn` | Quản lý tài khoản và cấu hình |

Có thể dùng tài khoản học sinh khác trong seed, ví dụ `hocsinh2@geoatlas.vn` đến `hocsinh9@geoatlas.vn`. Tài khoản `hocsinh10@geoatlas.vn` mặc định ở trạng thái khóa.

Lưu ý: ứng dụng mô phỏng xác thực ở phía trình duyệt. Không dùng tài khoản hoặc dữ liệu nhạy cảm thật.

## Cấu trúc dự án

```text
918e2a9d/
├── README.md
├── inspect-attachment.ps1
├── region-photo-records.json
├── source-region-photos.py
├── vibe_images/
└── dist/
    ├── 403.html
    ├── 404.html
    ├── index.html
    ├── login.html
    ├── register.html
    ├── forgot-password.html
    ├── visitor-preview.html
    ├── student-*.html
    ├── teacher-*.html
    ├── admin-*.html
    ├── assets/
    │   ├── data/
    │   │   ├── seed.js
    │   │   ├── provinces.geojson
    │   │   ├── province-north.js
    │   │   ├── province-south.js
    │   │   └── province-profiles.js
    │   ├── images/
    │   │   ├── provinces/
    │   │   └── zones/
    │   ├── audio/
    │   └── vendor/leaflet/
    ├── css/
    │   ├── style.css
    │   └── responsive.css
    └── js/
        ├── api.js
        ├── main.js
        └── modules/
```

Các tệp chính:

- `dist/assets/data/seed.js`: dữ liệu mẫu, tài khoản, vùng, địa danh, bài học, quiz, bài tập và nhật ký.
- `dist/js/api.js`: mock API dựa trên `localStorage`.
- `dist/js/main.js`: session, phân quyền, header, footer, modal, toast, theme và âm thanh.
- `dist/js/modules/`: xử lý riêng cho từng trang và vai trò.
- `dist/css/style.css`: giao diện chính.
- `dist/css/responsive.css`: breakpoint và bố cục trên thiết bị nhỏ.

## Dữ liệu và lưu trữ

Ứng dụng dùng hai khóa chính trong `localStorage`:

| Khóa | Nội dung |
|---|---|
| `geoatlas_db_v1` | Hầu hết dữ liệu ứng dụng: người dùng, vùng, địa danh, bài học, quiz, bài tập, thông báo, nhật ký |
| `geoatlas_session` | Phiên đăng nhập của người dùng hiện tại |

Còn có các khóa tùy chọn cho giao diện:

- `geoatlas_theme`: chủ đề tối hoặc sáng.
- `geoatlas_sound`: trạng thái âm thanh.

Mock API trong `js/api.js` mô phỏng các thao tác CRUD bất đồng bộ. Dữ liệu được lưu trên từng trình duyệt/profile và không đồng bộ giữa máy tính, trình duyệt hoặc tab ở các origin khác nhau.

## Reset dữ liệu

### Cách 1: Qua giao diện quản trị

Đăng nhập bằng tài khoản quản trị viên, mở trang cấu hình và dùng chức năng **Khôi phục dữ liệu mẫu** nếu tính năng hiển thị trong giao diện.

### Cách 2: Xóa storage của trình duyệt

1. Mở DevTools bằng `F12`.
2. Chọn tab **Application** (Chrome/Edge) hoặc **Storage** (Firefox).
3. Chọn `Local Storage`.
4. Xóa:
   - `geoatlas_db_v1`
   - `geoatlas_session`
   - `geoatlas_theme`
   - `geoatlas_sound`
5. Tải lại trang.

Hoặc chạy trong Console:

```javascript
localStorage.removeItem('geoatlas_db_v1');
localStorage.removeItem('geoatlas_session');
localStorage.removeItem('geoatlas_theme');
localStorage.removeItem('geoatlas_sound');
location.reload();
```

## Trang và điều hướng

| Nhóm | Trang |
|---|---|
| Công khai | `index.html`, `visitor-preview.html`, `login.html`, `register.html`, `forgot-password.html` |
| Học sinh | `student-dashboard.html`, `student-map.html`, `student-layers.html`, `student-region.html`, `student-quiz.html`, `student-submission.html` |
| Giáo viên | `teacher-dashboard.html`, `teacher-region-manage.html`, `teacher-map-build.html`, `teacher-lesson-build.html`, `teacher-assignment.html` |
| Quản trị | `admin-dashboard.html`, `admin-user-management.html`, `admin-config.html` |
| Chung | `profile.html`, `settings.html`, `notifications.html` |
| Hệ thống | `403.html`, `404.html`, `BTL.html` |

Trang có phân quyền sẽ chuyển hướng sang trang phù hợp vai trò hoặc trang lỗi nếu người dùng không đủ quyền.

## Công cụ hỗ trợ tài liệu ảnh

### `source-region-photos.py`

Script Python tải ảnh tài liệu cho 9 vùng từ Wikimedia Commons, chuyển sang WebP và ghi metadata nguồn vào `region-photo-records.json`.

Script có thể yêu cầu sửa đường dẫn `root` trong file để trỏ tới thư mục dự án hiện tại.

Cài thư viện:

```powershell
pip install pillow
```

Chạy:

```powershell
python source-region-photos.py
```

Script sẽ tải ảnh kích thước phù hợp, chuyển sang RGB/WebP và kiểm tra kích thước tối thiểu trước khi ghi dữ liệu.

### `inspect-attachment.ps1`

Script PowerShell dùng Windows OCR API để đọc nội dung văn bản trong một tệp ảnh.

```powershell
powershell -ExecutionPolicy Bypass -File .\inspect-attachment.ps1 -Path "C:\duong-dan\anh.png"
```

Script yêu cầu Windows hỗ trợ OCR profile ngôn ngữ tương ứng và có thể không chạy trên Linux hoặc macOS.

### `region-photo-records.json`

File lưu caption tiếng Việt, tác giả, giấy phép, link nguồn và kích thước ảnh được tạo bởi script Python.

## Kiểm thử thủ công

| Kịch bản | Các bước |
|---|---|
| Đăng nhập học sinh | Mở trang đăng nhập → bấm tài khoản demo học sinh → xác nhận chuyển tới dashboard |
| Học sinh làm quiz | Chọn vùng → mở quiz → trả lời → xem kết quả và giải thích |
| Nộp bài tập | Vào trang nộp bài → nhập nội dung hoặc tệp → gửi → xác nhận trạng thái |
| Giáo viên chấm bài | Đăng nhập giáo viên → mở bài nộp → nhập điểm và nhận xét → chấm |
| Giáo viên giao bài | Mở trang bài tập → tạo bài mới → đặt hạn nộp và vùng học tập |
| Quản trị tài khoản | Đăng nhập admin → tìm tài khoản → đổi trạng thái hoặc vai trò |
| Duyệt giảng viên | Đăng ký tài khoản giáo viên hoặc bấm tài khoản pending → admin duyệt |
| Responsive | Kiểm tra ở desktop, tablet và mobile; kiểm tra menu, bảng và modal |
| Theme và âm thanh | Chuyển sáng/tối và bật/tắt âm thanh; tải lại trang để kiểm tra lưu trạng thái |
| Phân quyền | Đăng nhập vai trò khác và thử truy cập trang không thuộc vai trò |

Nếu thay đổi dữ liệu seed, hãy dùng chức năng reset hoặc xóa `geoatlas_db_v1` trước khi kiểm thử để seed mới được nạp lại.

## Lưu ý triển khai

- Đây là prototype front-end; `js/api.js` không thay thế backend thật.
- Mật khẩu demo và dữ liệu người dùng được lưu dưới dạng chuỗi trong seed/localStorage, không phù hợp cho môi trường production.
- Xác thực, quyền truy cập và kiểm tra dữ liệu chỉ mang tính mô phỏng phía trình duyệt.
- Không nên dùng khi có dữ liệu cá nhân nhạy cảm.
- Khi triển khai công khai, cần thay bằng API server, cơ sở dữ liệu, mã hóa mật khẩu, session/bearer token và kiểm tra quyền phía server.
- Nội dung địa lý là dữ liệu minh họa: độ cao, dân số, nhiệt độ và số liệu kinh tế có thể chưa mang tính chính thức.
- Đường dẫn trong dự án sử dụng tương đối nên cần serve thư mục `dist` làm thư mục gốc.

## Hình ảnh và bản quyền

- Cơ sở ảnh cho các vùng trong `dist/assets/images/zones` và ảnh tỉnh trong `dist/assets/images/provinces`.
- Metadata ảnh tài liệu được lưu trong `region-photo-records.json`.
- Mỗi mục ghi tên tác giả, tên file Commons, loại giấy phép và URL giấy phép/nguồn.
- Khi đưa ứng dụng vào sử dụng công khai, cần kiểm tra lại từng yêu cầu ghi công, điều khoản chia sẻ tương tự và giấy phép của hình ảnh.
- Dữ liệu ảnh địa lý, tỉnh thành và bản đồ chỉ dùng cho mục đích demo và học tập; không thay thế bản đồ hoặc số liệu hành chính chính thức.

## Thông tin đồ án

- Tên đồ án: **GeoAtlas – Robinson và bài học địa lý Việt Nam**
- Học phần: **CSE122**
- Nhóm nhân vật: Robinson và Friday
- Năm triển khai: 2026
- Tác giả ghi trong giao diện: **Trần Minh Huyền (2551271165)**

